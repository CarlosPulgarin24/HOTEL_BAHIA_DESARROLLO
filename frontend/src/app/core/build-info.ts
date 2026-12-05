import { version } from '../../../package.json';

/**
 * Commit con el que se compiló la web. Lo inyecta el pipeline con:
 *   ng build --define "GIT_COMMIT='<sha>'"
 * En local no existe y se muestra "local".
 */
declare const GIT_COMMIT: string | undefined;

export const buildInfo = {
  version,
  commit: typeof GIT_COMMIT === 'string' ? GIT_COMMIT : 'local',
} as const;
