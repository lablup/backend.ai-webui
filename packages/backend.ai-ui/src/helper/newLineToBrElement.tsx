import { map, split } from 'lodash-es';

export const newLineToBrElement = (
  text: string,
  separatorRegExp = /(<br\s*\/?>|\n)/,
) => {
  return map(split(text, separatorRegExp), (line, index) => {
    return line.match(separatorRegExp) ? <br key={index} /> : line;
  });
};
