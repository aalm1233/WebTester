export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  template: string;
  fileExtension: string;
  builtin: boolean;
}

export const curlTemplate: TemplateDefinition = {
  id: 'curl',
  name: 'cURL',
  description: 'Generate cURL command line scripts',
  fileExtension: 'sh',
  builtin: true,
  template: `#!/bin/bash
# Generated from REST recording
# Total requests: {{ entries | length }}

{% for entry in entries %}
# Request {{ loop.index }}: {{ entry.request.method }} {{ entry.request.url }}
curl -X {{ entry.request.method }} \\
  '{{ entry.request.url | escapeShell }}' \\
{% for key, value in entry.request.headers | toPairs %}
  -H '{{ key | escapeShell }}: {{ value | escapeShell }}' \\
{% endfor %}
{% if entry.request.body %}
  -d '{{ entry.request.body | escapeShell }}'
{% else %}
  --compressed
{% endif %}

{% endfor %}
`,
};

export const pythonRequestsTemplate: TemplateDefinition = {
  id: 'python-requests',
  name: 'Python requests',
  description: 'Generate Python requests library scripts',
  fileExtension: 'py',
  builtin: true,
  template: `import requests

# Generated from REST recording
# Total requests: {{ entries | length }}

session = requests.Session()

{% for entry in entries %}
# Request {{ loop.index }}: {{ entry.request.method }} {{ entry.request.url }}
headers_{{ loop.index }} = {{ entry.request.headers | jsonStringify }}

{% if entry.request.body %}
data_{{ loop.index }} = '{{ entry.request.body | escapeString }}'
response_{{ loop.index }} = session.{{ entry.request.method | lower }}(
    '{{ entry.request.url | escapeString }}',
    headers=headers_{{ loop.index }},
    data=data_{{ loop.index }},
)
{% else %}
response_{{ loop.index }} = session.{{ entry.request.method | lower }}(
    '{{ entry.request.url | escapeString }}',
    headers=headers_{{ loop.index }},
)
{% endif %}
print(f'[{{ loop.index }}] {{ entry.request.method }} {{ entry.request.url }} -> {response_{{ loop.index }}.status_code}')

{% endfor %}
`,
};

export const jsFetchTemplate: TemplateDefinition = {
  id: 'js-fetch',
  name: 'JavaScript fetch',
  description: 'Generate JavaScript fetch API scripts',
  fileExtension: 'js',
  builtin: true,
  template: `// Generated from REST recording
// Total requests: {{ entries | length }}

async function replay() {
{% for entry in entries %}
  // Request {{ loop.index }}: {{ entry.request.method }} {{ entry.request.url }}
  const response{{ loop.index }} = await fetch('{{ entry.request.url | escapeString }}', {
    method: '{{ entry.request.method }}',
    headers: {{ entry.request.headers | jsonStringify(4) | indent(4) }},
{% if entry.request.body %}
    body: '{{ entry.request.body | escapeString }}',
{% endif %}
  });
  console.log(\`[{{ loop.index }}] {{ entry.request.method }} {{ entry.request.url }} -> \${response{{ loop.index }}.status}\`);

{% endfor %}
}

replay().catch(console.error);
`,
};

export const defaultTemplates: TemplateDefinition[] = [
  curlTemplate,
  pythonRequestsTemplate,
  jsFetchTemplate,
];
