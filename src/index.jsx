import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Story, TOTAL} from './Story.jsx';
registerRoot(() => <Composition id="Story" component={Story} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
