import { streamingMarkdownExtension } from "@tanstack/markdown/extensions/streaming";
import type {
  MarkdownComponentProps,
  MarkdownComponents,
} from "@tanstack/markdown/react";
import { Markdown } from "@tanstack/markdown/react";
import { Link } from "@tanstack/react-router";
import { createContext, use } from "react";
import { sortBy } from "remeda";

import type { Title } from "./chat-titles";
import { titlePages } from "./chat-titles";

const extensions = [streamingMarkdownExtension()];

// The link's component needs the titles to build a typed route link, and a component map has to keep its identity between renders.
const ReplyTitles = createContext<Title[]>([]);

// The model links a title by its page on this site, like /movies/949.
const readPage = (title: Title) =>
  titlePages[title.mediaType].to.replace("$id", String(title.id));

const TitleLink = ({ children, href }: MarkdownComponentProps<"a">) => {
  const title = use(ReplyTitles).find(
    (candidate) => readPage(candidate) === href,
  );

  // A footnote's links skip urlTransform and lead inside the reply.
  if (!title) {
    return <span>{children}</span>;
  }

  return (
    <Link
      className="font-medium underline underline-offset-4 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      params={{ id: title.id }}
      to={titlePages[title.mediaType].to}
    >
      {children}
    </Link>
  );
};

const components = { a: TitleLink } satisfies MarkdownComponents;

// A link arrives a few characters at a time, and the parser shows an unfinished one as raw markdown. The unfinished link at the end of a reply stays hidden until it closes.
const hideUnfinishedLink = (text: string) =>
  text.replace(/\[[^\]\n]*(?:\]\([^)\n]*)?$/u, "");

/**
 * The titles a reply links, in the order it first links them.
 *
 * Reads a link written as `[words](/movies/949)`, which is the only form the model is told to write.
 */
export const pickLinkedTitles = (text: string, titles: Title[]) =>
  sortBy(
    titles.filter((title) => text.includes(`](${readPage(title)})`)),
    (title) => text.indexOf(`](${readPage(title)})`),
  );

interface ChatReplyProps {
  /** The reply as the model wrote it, in markdown. It may still be arriving. */
  text: string;
  /** Every title a tool returned during the conversation. */
  titles: Title[];
}

/** One reply as formatted text, with each title it links leading to that title's page. */
export const ChatReply = ({ text, titles }: ChatReplyProps) => (
  // The width cap holds a line to about 75 characters when the panel is expanded.
  <div className="flex max-w-lg flex-col gap-3 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
    <ReplyTitles value={titles}>
      <Markdown
        components={components}
        extensions={extensions}
        // A reply is untrusted text. A line of dashes must not turn its opening into metadata, and a heading's id would change with every word that arrives.
        frontmatter={false}
        headingIds={false}
        // Only a link to a title a tool returned stays a link. Any other link keeps its words, and an image is dropped.
        urlTransform={(url, kind) =>
          kind === "link" && titles.some((title) => readPage(title) === url)
            ? url
            : null
        }
      >
        {hideUnfinishedLink(text)}
      </Markdown>
    </ReplyTitles>
  </div>
);
