import type { CV } from '@techstark/opencv-js';

import type { ContourRegion, NormalizedRgbaImage } from '../../../types/recognition.js';
import { consolidateContourRegions } from '../domain/consolidateContourRegions.js';
import { rectanglesNearlyEqual } from '../utils/rectanglesNearlyEqual.js';

const MAX_REGION_AREA_RATIO = 0.96;
const MIN_REGION_AREA_RATIO = 0.0005;
const MIN_REGION_DIMENSION = 4;
interface OpenCvModule {
  readonly default: CV;
}

/*** Detect stable rectangular regions from normalized RGBA pixels with OpenCV contours. */
export async function detectContourRegionsAsync(
  pixels: NormalizedRgbaImage,
): Promise<readonly ContourRegion[]> {
  const cv = await loadOpenCvAsync();
  const source = cv.matFromArray(
    pixels.height,
    pixels.width,
    readCvConstant(cv.CV_8UC4, 'CV_8UC4'),
    Array.from(pixels.data),
  );
  const gray = new cv.Mat();
  const edges = new cv.Mat();
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();
  try {
    cv.cvtColor(source, gray, readCvConstant(cv.COLOR_RGBA2GRAY, 'COLOR_RGBA2GRAY'));
    cv.Canny(gray, edges, 40, 120);
    cv.findContours(
      edges,
      contours,
      hierarchy,
      readCvConstant(cv.RETR_LIST, 'RETR_LIST'),
      readCvConstant(cv.CHAIN_APPROX_SIMPLE, 'CHAIN_APPROX_SIMPLE'),
    );
    return consolidateContourRegions(
      collectContourRegions(cv, contours, pixels.width, pixels.height),
      pixels.width,
      pixels.height,
    );
  } finally {
    hierarchy.delete();
    contours.delete();
    edges.delete();
    gray.delete();
    source.delete();
  }
}

/*** Load OpenCV only for operations that require its contour engine. */
async function loadOpenCvAsync(): Promise<CV> {
  const module: unknown = await import('@techstark/opencv-js');
  if (!isOpenCvModule(module)) throw new Error('OpenCV did not provide its runtime module.');
  return module.default;
}

/*** Validate the OpenCV module shape at its dynamically loaded boundary. */
function isOpenCvModule(value: unknown): value is OpenCvModule {
  return typeof value === 'object' && value !== null && 'default' in value;
}

/*** Validate an OpenCV numeric constant at the dynamically loaded boundary. */
function readCvConstant(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`OpenCV constant ${name} is unavailable.`);
  }
  return value;
}

/*** Convert OpenCV contours to de-duplicated regions while discarding visual noise. */
function collectContourRegions(
  cv: CV,
  contours: InstanceType<CV['MatVector']>,
  width: number,
  height: number,
): readonly ContourRegion[] {
  const screenArea = width * height;
  const regions: ContourRegion[] = [];
  for (let index = 0; index < contours.size(); index += 1) {
    const contour = contours.get(index);
    try {
      const rect = cv.boundingRect(contour);
      const bounds = { height: rect.height, width: rect.width, x: rect.x, y: rect.y };
      const areaRatio = (bounds.width * bounds.height) / screenArea;
      if (
        bounds.width < MIN_REGION_DIMENSION ||
        bounds.height < MIN_REGION_DIMENSION ||
        areaRatio < MIN_REGION_AREA_RATIO ||
        areaRatio > MAX_REGION_AREA_RATIO ||
        regions.some((region) => rectanglesNearlyEqual(region.bounds, bounds))
      )
        continue;
      regions.push({ bounds });
    } finally {
      contour.delete();
    }
  }
  return regions;
}
