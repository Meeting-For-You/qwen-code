import { useEffect, useMemo, useRef, useState } from 'react';
import { WifiOffIcon } from 'lucide-react';
import {
  DaemonSessionProvider,
  useWorkspace,
  useWorkspaceActions,
} from '@qwen-code/webui/daemon-react-sdk';
import type {
  DaemonCapabilities,
  DaemonWorkspaceCapability,
} from '@qwen-code/sdk/daemon';
import { App, type WebShellProps } from '../App';
import {
  WEB_SHELL_HISTORY_PAGE_SIZE,
  WEB_SHELL_MAX_TRANSCRIPT_BLOCKS,
} from '../constants/sessions';
import { getTranslator, normalizeLanguage } from '../i18n';
import { Spinner } from './ui/spinner';
import { WorkspaceUnavailableState } from './WorkspaceUnavailableState';
interface WorkspaceSessionProviderProps {
  sessionId?: string;
  workspaceId?: string;
  workspaceCwd?: string;
  lockWorkspaceCwd?: string;
  clientId?: string;
  restartSseOnPrompt?: boolean;
  historyPageSize?: number;
  webShellProps: WebShellProps;
}

export function WorkspaceSessionProvider({
  sessionId,
  workspaceId,
  workspaceCwd,
  lockWorkspaceCwd,
  clientId,
  restartSseOnPrompt,
  historyPageSize = WEB_SHELL_HISTORY_PAGE_SIZE,
  webShellProps,
}: WorkspaceSessionProviderProps) {
  const workspace = useWorkspace();
  const { addWorkspace } = useWorkspaceActions();
  const { refreshCapabilities } = workspace;
  const hasCapabilities = workspace.capabilities !== undefined;
  const [usePrimaryNewSession, setUsePrimaryNewSession] = useState(false);
  const [registeredWorkspace, setRegisteredWorkspace] = useState<{
    requestedCwd: string;
    workspace: DaemonWorkspaceCapability;
  }>();
  const [registrationErrorCwd, setRegistrationErrorCwd] = useState<string>();
  const refreshRef = useRef<
    | {
        cwd: string;
        promise: Promise<DaemonCapabilities | undefined>;
      }
    | undefined
  >(undefined);
  const registrationRef = useRef<
    | {
        cwd: string;
        promise: ReturnType<typeof addWorkspace>;
      }
    | undefined
  >(undefined);
  useEffect(
    () => setUsePrimaryNewSession(false),
    [sessionId, lockWorkspaceCwd, workspaceCwd, workspaceId],
  );
  const effectiveSessionId = usePrimaryNewSession ? undefined : sessionId;
  const effectiveWorkspaceCwd = usePrimaryNewSession
    ? undefined
    : (lockWorkspaceCwd ?? workspaceCwd);
  const effectiveWorkspaceId = effectiveWorkspaceCwd ? undefined : workspaceId;
  const pathWorkspace = useMemo(() => {
    const listedWorkspace = workspace.capabilities?.workspaces?.find(
      (entry) => entry.cwd === effectiveWorkspaceCwd,
    );
    if (listedWorkspace) return listedWorkspace;
    if (
      effectiveWorkspaceCwd &&
      effectiveWorkspaceCwd === workspace.capabilities?.workspaceCwd
    ) {
      return {
        id: 'primary',
        cwd: effectiveWorkspaceCwd,
        primary: true,
        trusted: true,
      };
    }
    return undefined;
  }, [
    effectiveWorkspaceCwd,
    workspace.capabilities?.workspaceCwd,
    workspace.capabilities?.workspaces,
  ]);
  const registeredLockedWorkspace =
    lockWorkspaceCwd && registeredWorkspace?.requestedCwd === lockWorkspaceCwd
      ? registeredWorkspace.workspace
      : undefined;
  const targetWorkspace = effectiveWorkspaceCwd
    ? (pathWorkspace ?? registeredLockedWorkspace)
    : workspace.capabilities?.workspaces?.find(
        (entry) => entry.id === effectiveWorkspaceId,
      );
  const t = useMemo(
    () => getTranslator(normalizeLanguage(webShellProps.language)),
    [webShellProps.language],
  );
  useEffect(() => {
    if (pathWorkspace || refreshRef.current?.cwd !== lockWorkspaceCwd) {
      refreshRef.current = undefined;
    }
    if (!lockWorkspaceCwd || !hasCapabilities || pathWorkspace) return;
    if (registeredWorkspace?.requestedCwd === lockWorkspaceCwd) return;
    if (registrationErrorCwd === lockWorkspaceCwd) return;

    let cancelled = false;
    const resolveWorkspace = async () => {
      if (
        refreshCapabilities &&
        registrationRef.current?.cwd !== lockWorkspaceCwd
      ) {
        refreshRef.current ??= {
          cwd: lockWorkspaceCwd,
          promise: Promise.resolve(refreshCapabilities()).catch(
            () => undefined,
          ),
        };
        const capabilities = await refreshRef.current.promise;
        if (cancelled) return;
        if (
          capabilities?.workspaceCwd === lockWorkspaceCwd ||
          capabilities?.workspaces?.some(
            (entry) => entry.cwd === lockWorkspaceCwd,
          )
        )
          return;
      }

      try {
        if (registrationRef.current?.cwd !== lockWorkspaceCwd) {
          registrationRef.current = {
            cwd: lockWorkspaceCwd,
            promise: addWorkspace(lockWorkspaceCwd, { persist: true }),
          };
        }
        const result = await registrationRef.current.promise;
        if (cancelled) return;
        if (result.persisted !== true) {
          throw new Error('Workspace registration was not persisted');
        }
        setRegisteredWorkspace({
          requestedCwd: lockWorkspaceCwd,
          workspace: result,
        });
        setRegistrationErrorCwd(undefined);
        await Promise.resolve(refreshCapabilities?.()).catch(() => undefined);
      } catch {
        if (!cancelled) {
          setRegistrationErrorCwd(lockWorkspaceCwd);
        }
      }
    };
    void resolveWorkspace();
    return () => {
      cancelled = true;
    };
  }, [
    pathWorkspace,
    registeredWorkspace,
    registrationErrorCwd,
    hasCapabilities,
    refreshCapabilities,
    addWorkspace,
    lockWorkspaceCwd,
  ]);

  if (
    (effectiveWorkspaceCwd || effectiveWorkspaceId) &&
    workspace.status === 'error' &&
    (!lockWorkspaceCwd || !hasCapabilities)
  ) {
    return (
      <WorkspaceUnavailableState
        title={t('workspace.loadFailed')}
        description={t('workspace.loadFailedDescription')}
        actionLabel={t('common.retry')}
        theme={webShellProps.theme}
        icon={<WifiOffIcon />}
        onAction={() => {
          void workspace.refreshCapabilities?.().catch(() => {});
        }}
      />
    );
  }
  if (
    (effectiveWorkspaceCwd || effectiveWorkspaceId) &&
    !workspace.capabilities
  ) {
    return (
      <div
        data-web-shell-root
        data-web-shell-shadcn
        className={`flex min-h-32 w-full items-center justify-center gap-2 text-sm text-muted-foreground ${webShellProps.theme === 'dark' ? 'dark' : ''}`}
        role="status"
        aria-live="polite"
      >
        <Spinner />
        <span>{t('common.loading')}</span>
      </div>
    );
  }
  if (
    lockWorkspaceCwd &&
    !targetWorkspace &&
    registrationErrorCwd === lockWorkspaceCwd
  ) {
    return (
      <WorkspaceUnavailableState
        title={t('workspace.loadFailed')}
        description={t('workspace.loadFailedDescription')}
        actionLabel={t('common.retry')}
        theme={webShellProps.theme}
        icon={<WifiOffIcon />}
        onAction={() => {
          registrationRef.current = undefined;
          refreshRef.current = undefined;
          setRegistrationErrorCwd(undefined);
        }}
      />
    );
  }
  if (lockWorkspaceCwd && !targetWorkspace) {
    return (
      <div
        data-web-shell-root
        data-web-shell-shadcn
        className={`flex min-h-32 w-full items-center justify-center gap-2 text-sm text-muted-foreground ${webShellProps.theme === 'dark' ? 'dark' : ''}`}
        role="status"
        aria-live="polite"
      >
        <Spinner />
        <span>{t('common.loading')}</span>
      </div>
    );
  }
  if ((effectiveWorkspaceCwd || effectiveWorkspaceId) && !targetWorkspace) {
    return (
      <WorkspaceUnavailableState
        title={t('workspace.notFound')}
        description={t('workspace.notFoundDescription')}
        actionLabel={t('session.new')}
        theme={webShellProps.theme}
        onAction={() => {
          setUsePrimaryNewSession(true);
          webShellProps.onSessionIdChange?.(undefined, undefined);
        }}
      />
    );
  }

  return (
    <DaemonSessionProvider
      key="main-session"
      sessionId={effectiveSessionId}
      workspaceCwd={targetWorkspace?.cwd}
      clientId={clientId}
      historyPageSize={historyPageSize}
      subagentTranscriptMode="summary"
      maxBlocks={WEB_SHELL_MAX_TRANSCRIPT_BLOCKS}
      suppressOwnUserEcho
      restartEventStreamOnPrompt={restartSseOnPrompt}
    >
      <App
        {...webShellProps}
        historyPageSize={historyPageSize}
        restartSseOnPrompt={restartSseOnPrompt}
        initialSelectedWorkspaceCwd={
          !lockWorkspaceCwd && targetWorkspace ? targetWorkspace.cwd : undefined
        }
        lockedWorkspaceCwd={lockWorkspaceCwd ? targetWorkspace?.cwd : undefined}
        lockedWorkspaceCapability={
          lockWorkspaceCwd ? targetWorkspace : undefined
        }
      />
    </DaemonSessionProvider>
  );
}
