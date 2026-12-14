---
version: alpha
name: popcorn.fyi
description: A neutral, compact interface where posters and backdrops carry the color.
omitted:
  - section: colors
    reason: src/styles/global.css owns every color token.
  - section: typography
    reason: src/styles/global.css owns the font, and Tailwind owns the type scale.
  - section: rounded
    reason: src/styles/global.css owns the radius.
  - section: spacing
    reason: The site uses Tailwind's spacing scale unchanged.
  - section: motion
    reason: Components in src/components/ui own their timing.
  - section: components
    reason: Components in src/components/ui own their appearance.
---

# Design

This document guides new interface choices. It records intent and the patterns to reuse. `@src/styles/global.css` and the components in `src/components/ui/` own the exact colors, sizes, and timing, so this file repeats none of them.

## Overview

popcorn.fyi answers two questions about a title: is it worth watching, and where can it be watched. The artwork is the content. Posters, backdrops, and title logos supply the color, and the interface around them stays neutral so it does not compete.

The interface is compact and calm, with small controls, hairline borders, and little decoration. A page leads with what the visitor came for. A title's overview sits beside where to watch it, and a tab such as credits starts with its list under a one-line header.

## Colors

`@src/styles/global.css` holds every color as a semantic token, in a light scheme and a dark scheme. The site opens dark until a visitor picks light. The palette is shadcn's neutral: each token is a gray, and `destructive` is the one token with a hue.

Components name a token, such as `bg-muted` or `text-muted-foreground`. A selected control takes a neutral fill through the `secondary` variant, where another product would use a brand color. Color beyond the artwork comes from third-party marks: TMDB, JustWatch, and the rating sources. A mark that is hard to read in one scheme is swapped for the provider's own alternate, as the JustWatch credit does in light mode.

## Typography

Geist Variable sets all text, headings included. Text uses three weights: regular for body, medium for labels, and semibold for headings. Headings tighten their tracking, and a page title balances its lines.

The scale in use is short. A title's name is `text-3xl`, growing to `text-4xl` on a wide screen. A list page's title is `text-2xl`, a section heading `text-lg`, body text `text-sm`, and secondary facts `text-xs`. Counts and years that stack use tabular figures. Form fields render at 16px on touch screens, because iOS zooms into a smaller field.

## Layout

Header, content, and footer share one width: Tailwind's `container`, centered, with 16px of side padding. `ListContent` is the grid for a list of titles, people, or seasons, from two columns on a phone to six on a wide screen. `MediaShelf` is the row for a short set of related items, and it scrolls sideways.

Breakpoints sit where the content breaks. The filters move into a bottom panel below `sm`, and the title page becomes three columns at `lg`. A row that scrolls sideways on a phone fades at its right edge to show there is more. The page itself does not scroll sideways at any width.

Touch is decided by the pointer, not by the width. The `touch-target` utility gives a small control a tap area 44px tall on a touch screen without changing how it looks. A genre chip is the exception: on a touch screen it grows to 32px, and chips sit 12px apart, so wrapped rows stay 44px apart and read as one group. A status pill beside them stays small, since it is not a link.

## Elevation & depth

Surfaces are flat. A hairline border or a fill separates one surface from the next, and one boundary gets one of them. Shadows belong to surfaces that float: menus, dialogs, the search palette, and the bottom panel. The poster on a title page also casts one, because it overlaps the backdrop.

A poster tile has an inset 1px edge so a dark poster does not bleed into a dark page. The edge brightens on hover.

## Shapes

One radius, `--radius`, sets the ladder that every component reads. Posters and other images use `rounded-md`. Posters and portraits are 2:3. Stills and trailers are 16:9.

## Motion & micro-interaction

Little moves. Hover and focus change a color or an edge over 150ms. Menus, dialogs, and the bottom panel keep the enter and exit motion their shadcn components ship with. Reduced motion keeps the fades and removes the movement, through one rule in `@src/styles/global.css`.

## Voice & content strategy

Text is in sentence case, and a control names the action it performs: "Clear genre", "See all offers". The site says "TV shows", "Service" for a streaming provider, "More like this" for recommendations, and "Where to watch".

Facts about a title share one line, joined by a middle dot: "2010 · 148 minutes". A rating reads "8.4/10". Dates use the medium `Intl` style, such as "Nov 11, 1974". The country and its name come from `src/config/region.ts`, since a visitor setting for country and language is planned.

An empty state names what is missing and why: "Nothing like this yet", then "TMDB has no recommendations for this movie." Supplementary third-party data, such as ratings, renders nothing when it fails to load.

## Components

Components in `src/components/ui/` come from the shadcn CLI and own their appearance. A call site chooses placement and a variant. The buttons in use are mostly `outline` and `ghost`, and `secondary` marks a choice that is set.

These patterns repeat across the site. Reuse one before building another:

- **Poster tile:** `PosterFrame` inside a link, with the name and one line of facts below. It has no card around it.
- **Section lists:** the header links to Movies, TV shows, and People, and `SiteListNav` shows that section's lists as one row.
- **Search:** one palette, opened from the header, with `/`, or with `Cmd+K`. Its header control is a link to `/search`, so search works before scripts load. Each result row shows a small poster or portrait, or its kind's icon when TMDB has no image, so two titles with one name differ at a glance.
- **Ask:** one conversation, opened from the header on every page. From 1280px the panel docks beside the page, which stays in use, and stays open from page to page. `Cmd+B` or `Ctrl+B` opens and closes the docked panel. Below that it opens over the page, closes when the page changes, and expands for more room. On a title, person, collection, or discover page, a chip above the field names what the assistant has been told the visitor is looking at. A reply links each title it names and shows a poster tile for it, except the title of the page the visitor is on. The JustWatch credit sits under the field, since a reply can name where to watch at any point. The lookups behind a reply sit in one line that opens into steps. The conversation lasts as long as the browser tab, so a reload keeps it.
- **Filters:** `DiscoverFilterBar`. Each filter is a button that shows its value once set. On a phone the filters live in a bottom panel, and the ones that are set stay in the row.
- **Title header:** `MediaDetailView` gives Overview the full header with the backdrop. A phone shows the backdrop as a short strip, so the title stays on the first screen. A tablet shows the whole frame, up to half the screen, with the poster and the title on its faded lower part. From 1280px it is a strip again. The ratings and genres run the full width under the poster on a phone. `MediaDetailSummary` gives every other tab a small poster, the name, and one line of facts.
- **Empty state:** the shadcn `Empty` component.
- **Loading:** a route that waits on its data gives the router a `pendingComponent` in the shape of its page, built from skeletons such as `ListContentSkeleton` and `MediaShelfSkeleton`. It keeps the text a page knows before its data arrives, like a list's title or a title's tabs. The router shows it after 300ms, so a fast load swaps pages without a placeholder. A route with no `pendingComponent` keeps the last page on screen until the next one is ready.

## Do's and don'ts

- Do keep the interface neutral and let the artwork carry the color.
- Do reuse the poster tile and the list grid for a new list.
- Do add `touch-target` to a small link or button that stands alone, or `touch-target-square` to a small icon button whose neighbors sit 44px apart, center to center.
- Do check a change in light and dark, at a phone width and a laptop width.
- Don't add a raw color, an arbitrary value, or an appearance class at a call site.
- Don't copy a token's value into this file. Change it in `@src/styles/global.css`.
- Don't add a second place to search or filter. Extend the palette or the filter bar.
- Don't wrap a poster in a card, or stack a border, a fill, and a shadow on one boundary.
