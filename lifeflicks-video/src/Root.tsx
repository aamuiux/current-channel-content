import React from 'react';
import {Composition} from 'remotion';
import {Ep1} from './Ep1';
import {Thumb} from './Thumb';
import {Ep2} from './Ep2';
import {Thumb2} from './Thumb2';
import {Pipra, PIPRA_TOTAL} from './Pipra';
import {ThumbPipra} from './ThumbPipra';
import {Lomba, LOMBA_TOTAL} from './Lomba';
import {ThumbLomba} from './ThumbLomba';
import {Ep3, EP3_TOTAL} from './Ep3';
import {Thumb3} from './Thumb3';
import {Asol, ASOL_TOTAL} from './Asol';
import {ThumbAsol} from './ThumbAsol';
import {TOTAL as TOTAL2} from './timeline2';
import {TOTAL, FPS} from './timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="Ep1" component={Ep1} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Ep2" component={Ep2} durationInFrames={TOTAL2} fps={FPS} width={1080} height={1920} />
    <Composition id="Pipra" component={Pipra} durationInFrames={PIPRA_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Lomba" component={Lomba} durationInFrames={LOMBA_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Ep3" component={Ep3} durationInFrames={EP3_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Asol" component={Asol} durationInFrames={ASOL_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="ThumbAsol" component={ThumbAsol} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="ThumbLomba" component={ThumbLomba} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="ThumbPipra" component={ThumbPipra} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Thumb3" component={Thumb3} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Thumb2" component={Thumb2} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
