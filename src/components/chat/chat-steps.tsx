import type { UIMessage } from "@tanstack/ai-react";
import { EllipsisIcon, SearchIcon } from "lucide-react";
import { isNonNullish } from "remeda";
import * as v from "valibot";

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

type Part = UIMessage["parts"][number];

type Step = Extract<Part, { type: "tool-call" }>;

// The tools that look something up by name each call the name something else.
const LookupSchema = v.object({
  name: v.optional(v.string()),
  query: v.optional(v.string()),
  text: v.optional(v.string()),
});

const readLookup = (step: Step) => {
  const lookup = v.safeParse(LookupSchema, step.input);

  return lookup.success
    ? (lookup.output.query ?? lookup.output.name ?? lookup.output.text)
    : undefined;
};

// A step with no result is still running while the reply is on its way, and failed once the reply has stopped without it.
const readStatus = (step: Step, isWaiting: boolean) => {
  if (step.state !== "error" && step.output !== undefined) {
    return "done";
  }

  return step.state !== "error" && isWaiting ? "running" : "error";
};

const describeStep = (step: Step, status: ReturnType<typeof readStatus>) => {
  const lookup = readLookup(step);

  if (status === "error") {
    return isNonNullish(lookup)
      ? `Failed to look up "${lookup}"`
      : "Failed to browse TMDB";
  }

  if (status === "running") {
    return isNonNullish(lookup) ? `Looking up "${lookup}"` : "Browsing TMDB";
  }

  return isNonNullish(lookup) ? `Looked up "${lookup}"` : "Browsed TMDB";
};

// The summary speaks for its steps, since they stay closed until the visitor opens them.
const readSummaryStatus = (isWaiting: boolean, failed: number) => {
  if (isWaiting) {
    return "running";
  }

  return failed > 0 ? "error" : undefined;
};

const describeSummary = (count: number, failed: number) => {
  const searched = `Searched TMDB in ${count} ${count === 1 ? "step" : "steps"}`;

  // The failure shows as a color, which the words have to carry too.
  return failed > 0 ? `${searched}, ${failed} failed` : searched;
};

// Between two lookups nothing runs, while the model reads a result.
const describeRunning = (step: Step | undefined) =>
  step ? describeStep(step, "running") : "Searching TMDB";

interface ChatStepsProps {
  /** Whether the reply these parts belong to has yet to start. */
  isWaiting: boolean;
  /** Every part of one turn's replies. */
  parts: Part[];
}

/** What the assistant did before it answered: one line, closed until the visitor opens it into a step for each lookup. */
export const ChatSteps = ({ isWaiting, parts }: ChatStepsProps) => {
  const steps = parts.filter((part) => part.type === "tool-call");

  if (steps.length === 0) {
    return isWaiting ? (
      <Trace>
        <TraceLine status="running">
          <TraceIcon>
            <EllipsisIcon />
          </TraceIcon>
          <TraceTitle>Thinking</TraceTitle>
        </TraceLine>
      </Trace>
    ) : null;
  }

  // The steps stay closed, so the line names the lookup under way.
  const running = steps.findLast(
    (step) => readStatus(step, isWaiting) === "running",
  );

  const failed = steps.filter(
    (step) => readStatus(step, isWaiting) === "error",
  ).length;

  return (
    // On a touch screen the line's tap area reaches 12px past it, and the margin keeps that clear of a link in the reply's first line.
    <Trace className="pointer-coarse:mb-1">
      <TraceCollapsible>
        <TraceCollapsibleTrigger className="touch-target">
          <TraceLine status={readSummaryStatus(isWaiting, failed)}>
            <TraceIcon>
              <SearchIcon />
            </TraceIcon>
            <TraceTitle>
              {isWaiting
                ? describeRunning(running)
                : describeSummary(steps.length, failed)}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace>
            {steps.map((step) => {
              const status = readStatus(step, isWaiting);

              return (
                <TraceLine
                  key={step.id}
                  status={status === "done" ? undefined : status}
                >
                  <TraceTitle>{describeStep(step, status)}</TraceTitle>
                </TraceLine>
              );
            })}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
};
