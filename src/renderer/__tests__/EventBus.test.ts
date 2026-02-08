import { EventBus } from '../../shared/plugins/pluginAPI';

describe('EventBus', () => {
  let bus: EventBus;

  beforeEach(() => {
    bus = new EventBus();
  });

  it('should register and trigger event handlers', () => {
    const handler = jest.fn();
    bus.on('test', handler);
    bus.emit('test', 'arg1', 'arg2');
    expect(handler).toHaveBeenCalledWith('arg1', 'arg2');
  });

  it('should support multiple handlers for the same event', () => {
    const handler1 = jest.fn();
    const handler2 = jest.fn();
    bus.on('test', handler1);
    bus.on('test', handler2);
    bus.emit('test', 'data');
    expect(handler1).toHaveBeenCalledWith('data');
    expect(handler2).toHaveBeenCalledWith('data');
  });

  it('should remove handlers with off()', () => {
    const handler = jest.fn();
    bus.on('test', handler);
    bus.off('test', handler);
    bus.emit('test');
    expect(handler).not.toHaveBeenCalled();
  });

  it('should clear all handlers', () => {
    const handler = jest.fn();
    bus.on('event1', handler);
    bus.on('event2', handler);
    bus.clear();
    bus.emit('event1');
    bus.emit('event2');
    expect(handler).not.toHaveBeenCalled();
  });

  it('should not throw when emitting events with no handlers', () => {
    expect(() => bus.emit('nonexistent')).not.toThrow();
  });

  it('should catch errors in handlers without stopping other handlers', () => {
    const errorHandler = jest.fn(() => { throw new Error('test error'); });
    const normalHandler = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    bus.on('test', errorHandler);
    bus.on('test', normalHandler);
    bus.emit('test');

    expect(errorHandler).toHaveBeenCalled();
    expect(normalHandler).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
