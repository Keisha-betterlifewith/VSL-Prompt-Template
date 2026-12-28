export const FPS = 25;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOP_HEIGHT = 960;
export const BOTTOM_HEIGHT = 960;
export const COLORS = { darkBg: '#080808', white: '#FFFFFF', amber: '#FFB800', red: '#E8445A', green: '#2ECC9A', divider: 'rgba(255,255,255,0.25)' };
export const PURPLE = 'linear-gradient(135deg, #C030E0, #9B30FF)';
export const FONT = 'Inter, system-ui, sans-serif';
export const secToFrame = (sec: number) => Math.round(sec * FPS);
