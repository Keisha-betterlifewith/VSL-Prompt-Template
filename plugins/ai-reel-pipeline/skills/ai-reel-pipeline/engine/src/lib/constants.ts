export const FPS = 25;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOP_HEIGHT = 960;
export const BOTTOM_HEIGHT = 960;
// Better Life With Keisha palette (Founder & Brand Intelligence Blueprint, Dec 2026)
export const COLORS = { teal: '#07BDD6', gold: '#E8BF44', brown: '#4D2707', red: '#8B1509', black: '#050000', cream: '#FFF9EE', white: '#FFFFFF' };
export const PANEL = 'linear-gradient(160deg, rgba(45,22,4,0.50), rgba(5,0,0,0.62))'; // light enough that the scene's clip stays visible
export const HEAD = '"Cormorant Garamond", serif';
export const FONT = 'Mulish, sans-serif'; // Mulish is the current name of Muli
export const secToFrame = (sec: number) => Math.round(sec * FPS);
