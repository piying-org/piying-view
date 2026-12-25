import * as v from 'valibot';
import { firstValueFrom, shareReplay, skip } from 'rxjs';

import { createBuilder } from './util/create-builder';

describe('set-value-reset', () => {
  it('string 设置值后 reset, 再次设置同样的值仍然发射', async () => {
    const schema = v.pipe(v.string(), v.minLength(3));
    const control = createBuilder(schema).form.control!;
    let data = control.valueChanges.pipe(shareReplay(1));
    data.subscribe();
    const next = () => firstValueFrom(data.pipe(skip(1)));

    control.viewValueChange('good');
    expect(await next()).toBe('good');
    control.reset();
    expect(await next()).toBe(undefined);
    expect(control.value).toBeUndefined();
    control.viewValueChange('good');
    expect(await next()).toBe('good');
  });

  it('object reset 后, 再次设置同样的值仍然发射', async () => {
    const resolved = createBuilder(
      v.object({
        key1: v.pipe(v.string(), v.minLength(3)),
      }),
    );
    const control = resolved.form.control!;
    const child = resolved.get(['key1'])!.form.control!;
    let data = control.valueChanges.pipe(shareReplay(1));
    data.subscribe();
    const next = () => firstValueFrom(data.pipe(skip(1)));
    child.viewValueChange('good');
    expect(await next()).toEqual({ key1: 'good' });

    control.reset();
    expect(await next()).toBeUndefined();
    expect(control.value).toBeUndefined();

    child.viewValueChange('good');
    expect(await next()).toEqual({ key1: 'good' });
  });

  it('reset 优先默认值, 其次显式传入值, 都没有才 undefined', () => {
    const resolved = createBuilder(
      v.object({
        key1: v.optional(v.pipe(v.string(), v.minLength(3)), 'ab'),
      }),
    );
    const child = resolved.get(['key1'])!.form.control!;

    child.viewValueChange('good');
    expect(child.value).toBe('good');

    // 默认值 'ab' 本身不满足校验, 兜底为默认值而不是 undefined
    child.reset();
    expect(child.value).toBe('ab');

    child.reset('abc');
    expect(child.value).toBe('abc');

    child.reset();
    expect(child.value).toBe('ab');
  });
});
