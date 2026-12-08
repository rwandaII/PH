import { Fragment } from "react";

/** Words that may contain line breaks ("Our vision for\nsafe water"), shown with <br /> between the lines. */
export function Lines({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </>
  );
}
