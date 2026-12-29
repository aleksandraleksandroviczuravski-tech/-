import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Story, TOTAL} from './Story.jsx';
import {BeerStory, BEER_TOTAL} from './Beer.jsx';
registerRoot(() => (<>
  <Composition id="Story" component={Story} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
  <Composition id="Beer" component={BeerStory} width={1080} height={1920} fps={30} durationInFrames={BEER_TOTAL} />
</>));
