// Body zones for the front/back silhouette.
// Coordinates live in a 200 x 440 SVG viewBox.
// Front view is drawn facing the viewer, so the patient's RIGHT side is on the viewer's LEFT.
// Back view is drawn from behind, so the patient's LEFT side is on the viewer's LEFT.

export const ZONE_LABELS = {
  head: 'Head',
  neck: 'Neck',
  chest: 'Chest',
  abdomen: 'Stomach / belly',
  pelvis: 'Lower belly / groin',
  upperBack: 'Upper back',
  lowerBack: 'Lower back',
  hips: 'Hips / buttocks',
  leftArm: 'Left arm',
  rightArm: 'Right arm',
  leftLeg: 'Left leg',
  rightLeg: 'Right leg',
};

export const ZONE_ICONS = {
  head: '🧠',
  neck: '🦒',
  chest: '🫀',
  abdomen: '🫃',
  pelvis: '🩲',
  upperBack: '🔙',
  lowerBack: '🔙',
  hips: '🪑',
  leftArm: '💪',
  rightArm: '💪',
  leftLeg: '🦵',
  rightLeg: '🦵',
};

// Shapes are rounded rects or ellipses, kept large for head-tracking / dwell users.
const torsoShared = [
  { id: 'head', shape: 'ellipse', cx: 100, cy: 40, rx: 32, ry: 34 },
  { id: 'neck', shape: 'rect', x: 76, y: 72, w: 48, h: 22, r: 8 },
];

const limbs = (leftOnViewerLeft) => {
  const viewerLeftArm = leftOnViewerLeft ? 'leftArm' : 'rightArm';
  const viewerRightArm = leftOnViewerLeft ? 'rightArm' : 'leftArm';
  const viewerLeftLeg = leftOnViewerLeft ? 'leftLeg' : 'rightLeg';
  const viewerRightLeg = leftOnViewerLeft ? 'rightLeg' : 'leftLeg';
  return [
    { id: viewerLeftArm, shape: 'rect', x: 18, y: 96, w: 38, h: 170, r: 18 },
    { id: viewerRightArm, shape: 'rect', x: 144, y: 96, w: 38, h: 170, r: 18 },
    { id: viewerLeftLeg, shape: 'rect', x: 60, y: 262, w: 38, h: 172, r: 16 },
    { id: viewerRightLeg, shape: 'rect', x: 102, y: 262, w: 38, h: 172, r: 16 },
  ];
};

export const FRONT_ZONES = [
  ...torsoShared,
  { id: 'chest', shape: 'rect', x: 58, y: 94, w: 84, h: 70, r: 16 },
  { id: 'abdomen', shape: 'rect', x: 60, y: 164, w: 80, h: 56, r: 10 },
  { id: 'pelvis', shape: 'rect', x: 60, y: 220, w: 80, h: 42, r: 14 },
  ...limbs(false),
];

export const BACK_ZONES = [
  ...torsoShared,
  { id: 'upperBack', shape: 'rect', x: 58, y: 94, w: 84, h: 70, r: 16 },
  { id: 'lowerBack', shape: 'rect', x: 60, y: 164, w: 80, h: 56, r: 10 },
  { id: 'hips', shape: 'rect', x: 60, y: 220, w: 80, h: 42, r: 14 },
  ...limbs(true),
];
