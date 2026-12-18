import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Main} from './Video';
import data from './data.json';

const h = delayRender('fonts');
Promise.all([
  loadFont({family: 'DM Sans', url: staticFile('dm-sans-latin-500-normal.woff2'), weight: '500'}),
  loadFont({family: 'DM Sans', url: staticFile('dm-sans-latin-700-normal.woff2'), weight: '700'}),
  loadFont({family: 'DM Sans', url: staticFile('dm-sans-latin-800-normal.woff2'), weight: '800'}),
  loadFont({family: 'Caveat', url: staticFile('caveat-latin-700-normal.woff2'), weight: '700'}),
]).then(() => continueRender(h));

export const Root: React.FC = () => (
  <Composition id="Arrels" component={Main} durationInFrames={Math.round(data.total * 30)} fps={30} width={1920} height={1080} />
);
