export type AnalyticsProps = Record<string, string | number | boolean>;
export interface AnalyticsProvider {
  name: string;
  init(): void | Promise<void>;
  track(event: string, props: AnalyticsProps): void | Promise<void>;
  screen(name: string, props: AnalyticsProps): void | Promise<void>;
  identify(userId: string, traits: AnalyticsProps): void | Promise<void>;
  setUserProperties(props: AnalyticsProps): void | Promise<void>;
  reset(): void | Promise<void>;
}

type Operation = Exclude<keyof AnalyticsProvider, 'name' | 'init'>;

// Each provider has its own queue: slow or broken SDKs cannot block another SDK.
export function createFanout(providers: AnalyticsProvider[]) {
  const states = providers.map((provider) => {
    const ready = Promise.resolve()
      .then(() => provider.init())
      .then(() => true)
      .catch((error) => {
        console.warn(`[Analytics] ${provider.name} init failed`, error);
        return false;
      });
    return { provider, ready, tail: Promise.resolve() };
  });
  return async <K extends Operation>(method: K, ...args: Parameters<AnalyticsProvider[K]>) => {
    await Promise.all(
      states.map((state) => {
        state.tail = state.tail.then(async () => {
          if (!(await state.ready)) return;
          try {
            const call = state.provider[method] as (
              ...args: Parameters<AnalyticsProvider[K]>
            ) => void | Promise<void>;
            await call.apply(state.provider, args);
          } catch (error) {
            console.warn(`[Analytics] ${state.provider.name} ${method} failed`, error);
          }
        });
        return state.tail;
      }),
    );
  };
}
