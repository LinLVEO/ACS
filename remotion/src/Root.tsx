import React from 'react';
import {Still} from 'remotion';
import {
  DesignStill,
  HeroStill,
  LifecycleStill,
  WorkflowStill,
} from './Stills';

export const RemotionRoot = () => {
  return (
    <>
      <Still
        id="Hero"
        component={HeroStill}
        width={1600}
        height={900}
      />
      <Still
        id="Workflow"
        component={WorkflowStill}
        width={1600}
        height={900}
      />
      <Still
        id="Lifecycle"
        component={LifecycleStill}
        width={1600}
        height={900}
      />
      <Still
        id="Design"
        component={DesignStill}
        width={1600}
        height={900}
      />
    </>
  );
};
