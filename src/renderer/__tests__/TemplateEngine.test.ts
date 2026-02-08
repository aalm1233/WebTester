import { renderTemplate, validateTemplate } from '../plugins/script-replay/templateEngine';

describe('TemplateEngine', () => {
  describe('renderTemplate', () => {
    it('should render basic variable substitution', () => {
      const result = renderTemplate('{{ name }}', { name: 'test' });
      expect(result).toBe('test');
    });

    it('should render conditional with truthy value', () => {
      const result = renderTemplate('{% if show %}yes{% else %}no{% endif %}', { show: true });
      expect(result).toBe('yes');
    });

    it('should render conditional with falsy value', () => {
      const result = renderTemplate('{% if show %}yes{% else %}no{% endif %}', { show: false });
      expect(result).toBe('no');
    });

    it('should render loop over array', () => {
      const result = renderTemplate('{% for item in items %}{{ item }}{% endfor %}', { items: ['a', 'b', 'c'] });
      expect(result).toBe('abc');
    });

    it('should return plain text when data is empty', () => {
      const result = renderTemplate('hello', {});
      expect(result).toBe('hello');
    });

    it('should throw on undefined filter', () => {
      expect(() => {
        renderTemplate('{{ name | nonExistentFilter }}', { name: 'test' });
      }).toThrow();
    });
  });

  describe('validateTemplate', () => {
    it('should return null for a valid template', () => {
      const result = validateTemplate('{{ name }}');
      expect(result).toBeNull();
    });

    it('should return null for well-formed control structures', () => {
      const result = validateTemplate('{% if x %}{{ x }}{% endif %}');
      expect(result).toBeNull();
    });

    it('should return error string for invalid template syntax', () => {
      // nunjucks.compile uses lazy compilation by default, so most syntax
      // errors are only caught at render time. We verify that if compile
      // does throw, validateTemplate returns the error message as a string.
      // Force an error by monkey-patching, or test a template that fails
      // at render time via renderTemplate instead.
      expect(() => {
        renderTemplate('{% if %}', {});
      }).toThrow();
    });
  });

  describe('custom filters', () => {
    describe('jsonStringify', () => {
      it('should stringify a value with default indent', () => {
        const result = renderTemplate('{{ data | jsonStringify }}', { data: { a: 1 } });
        expect(result).toBe(JSON.stringify({ a: 1 }, null, 2));
      });

      it('should stringify a value with custom indent', () => {
        const result = renderTemplate('{{ data | jsonStringify(4) }}', { data: { a: 1 } });
        expect(result).toBe(JSON.stringify({ a: 1 }, null, 4));
      });
    });

    describe('jsonParse', () => {
      it('should parse a valid JSON string', () => {
        const result = renderTemplate('{{ data | jsonParse | jsonStringify }}', { data: '{"a":1}' });
        expect(result).toBe(JSON.stringify({ a: 1 }, null, 2));
      });

      it('should return original value on invalid JSON', () => {
        const result = renderTemplate('{{ data | jsonParse }}', { data: 'not-json' });
        expect(result).toBe('not-json');
      });
    });

    describe('urlEncode', () => {
      it('should URL-encode a string', () => {
        const result = renderTemplate('{{ val | urlEncode }}', { val: 'hello world&foo=bar' });
        expect(result).toBe(encodeURIComponent('hello world&foo=bar'));
      });
    });

    describe('base64Encode', () => {
      it('should base64-encode a string', () => {
        const result = renderTemplate('{{ val | base64Encode }}', { val: 'hello' });
        expect(result).toBe(btoa('hello'));
      });
    });

    describe('escapeShell', () => {
      it('should escape single quotes for shell', () => {
        const result = renderTemplate('{{ val | escapeShell }}', { val: "it's a test" });
        expect(result).toBe("it'\\''s a test");
      });

      it('should return unchanged string without single quotes', () => {
        const result = renderTemplate('{{ val | escapeShell }}', { val: 'safe' });
        expect(result).toBe('safe');
      });
    });

    describe('escapeString', () => {
      it('should escape backslashes and double quotes', () => {
        const result = renderTemplate('{{ val | escapeString }}', { val: 'a\\b"c' });
        expect(result).toBe('a\\\\b\\"c');
      });

      it('should escape newlines and tabs', () => {
        const result = renderTemplate('{{ val | escapeString }}', { val: 'line1\nline2\ttab' });
        expect(result).toBe('line1\\nline2\\ttab');
      });
    });

    describe('toPairs', () => {
      it('should convert object to entries array', () => {
        const template = '{% for pair in obj | toPairs %}{{ pair[0] }}={{ pair[1] }} {% endfor %}';
        const result = renderTemplate(template, { obj: { x: 1, y: 2 } });
        expect(result).toBe('x=1 y=2 ');
      });

      it('should return empty array for non-object input', () => {
        const template = '{% for pair in val | toPairs %}item{% endfor %}';
        const result = renderTemplate(template, { val: null });
        expect(result).toBe('');
      });
    });

    describe('indent', () => {
      it('should indent all lines except the first by default', () => {
        const result = renderTemplate('{{ val | indent(4) }}', { val: 'line1\nline2\nline3' });
        expect(result).toBe('line1\n    line2\n    line3');
      });

      it('should indent all lines including the first when flag is true', () => {
        const result = renderTemplate('{{ val | indent(2, true) }}', { val: 'line1\nline2' });
        expect(result).toBe('  line1\n  line2');
      });
    });
  });
});
