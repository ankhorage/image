export interface RemoveBackgroundInput {
  readonly input: string;
  readonly output: string;
}

export interface RemoveBackgroundResult {
  readonly output: string;
  readonly width: number;
  readonly height: number;
}
