import { BaseErrorListener, CharStream, CommonTokenStream } from 'antlr4ng';
import type { ATNSimulator, RecognitionException, Recognizer, Token } from 'antlr4ng';
import { PplLexer } from './generated/PplLexer';
import { PplParser } from './generated/PplParser';
import type { ProgramContext } from './generated/PplParser';

/** Lines and columns start at 1; columns count Unicode characters (ANTLR's own columns start at 0). */
export interface ParseError { line: number; column: number; message: string }

class Collector extends BaseErrorListener {
  constructor(private readonly errors: ParseError[]) { super(); }
  override syntaxError<S extends Token, T extends ATNSimulator>(
    _recognizer: Recognizer<T>, _symbol: S | null, line: number, column: number, message: string, _e: RecognitionException | null,
  ): void {
    this.errors.push({ line, column: column + 1, message });
  }
}

export function parse(text: string, file: string): { tree: ProgramContext; errors: ParseError[] } {
  const errors: ParseError[] = [];
  const input = CharStream.fromString(text);
  input.name = file;
  const lexer = new PplLexer(input);
  const parser = new PplParser(new CommonTokenStream(lexer));
  for (const recognizer of [lexer, parser]) {
    recognizer.removeErrorListeners();
    recognizer.addErrorListener(new Collector(errors));
  }
  return { tree: parser.program(), errors };
}
