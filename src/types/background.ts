export interface RemoveBackgroundInput {
  readonly input: string;
  readonly output: string;
}

export interface RemoveBackgroundResult {
  readonly height: number;
  readonly output: string;
  readonly width: number;
}
