import test from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio, resolveThemeColors, validateThemeContrast, validateThemeDocuments } from '../../scripts/contrast.ts';
import { loadTokenDocuments } from '../../scripts/token-validation.ts';
import { jsonObjectAtPath, setTokenValueAtPath, tokenDefinitionAtPath } from './token-test-helpers.ts';

test('calculates WCAG contrast ratios from opaque hex colors', () => {
  assert.equal(contrastRatio('#000000', '#ffffff'), 21);
  assert.equal(contrastRatio('#FFF', '#000'), 21);
  assert.equal(contrastRatio('#aBc', '#AABBCC'), 1);
});

test('rejects invalid or alpha-bearing hex colors instead of computing a misleading ratio', () => {
  for (const invalid of ['fff', '#12', '#gggggg', '#ffff', '#ffffff80', 'red', '#fff\n']) {
    assert.throws(() => contrastRatio(invalid, '#fff'), /opaque sRGB hex color/);
    assert.throws(() => contrastRatio('#fff', invalid), /opaque sRGB hex color/);
  }
});

test('applies the 3:1 and 4.5:1 thresholds before rounding', () => {
  const background = '#ffffff';
  const focusRingFailure = '#419ae7'; // 2.99961:1
  const textFailure = '#c35442'; // 4.49947:1
  const failures = validateThemeContrast({
    demo: { background, 'focus-ring': focusRingFailure, 'text-primary': textFailure }
  });
  assert.equal(contrastRatio(focusRingFailure, background).toFixed(2), '3.00');
  assert.equal(contrastRatio(textFailure, background).toFixed(2), '4.50');
  assert.ok(failures.some((error) => error.startsWith('demo: focus-ring on background is ')));
  assert.ok(failures.some((error) => error.startsWith('demo: text-primary on background is ')));

  const passes = validateThemeContrast({
    demo: { background, 'focus-ring': '#27a1c6', 'text-primary': '#827742' }
  });
  assert.ok(!passes.some((error) => error.startsWith('demo: focus-ring on background is ')));
  assert.ok(!passes.some((error) => error.startsWith('demo: text-primary on background is ')));
});

test('checks approved text pairings independently in light and dark themes', () => {
  const themes = {
    light: {
      background: '#ffffff', surface: '#ffffff', 'text-primary': '#000000',
      'text-secondary': '#333333', accent: '#000000', 'accent-text': '#000000', 'on-accent': '#ffffff', 'button-primary-hover': '#000000',
      'focus-ring': '#000000', danger: '#000000', 'border-strong': '#333333',
      success: '#000000', 'success-background': '#ffffff'
    },
    dark: {
      background: '#000000', surface: '#111111', 'text-primary': '#ffffff',
      'text-secondary': '#eeeeee', accent: '#ffffff', 'accent-text': '#ffffff', 'on-accent': '#000000', 'button-primary-hover': '#ffffff',
      'focus-ring': '#ffffff', danger: '#ffffff', 'border-strong': '#eeeeee',
      success: '#ffffff', 'success-background': '#000000'
    }
  };

  assert.deepEqual(validateThemeContrast(themes), []);

  themes.dark['text-secondary'] = '#555555';
  const errors = validateThemeContrast(themes);
  assert.ok(errors.some((error) => error.includes('dark') && error.includes('text-secondary')));

  themes.dark['text-secondary'] = '#eeeeee';
  themes.dark['button-primary-hover'] = '#333333';
  assert.ok(validateThemeContrast(themes).some((error) => error.includes('button-primary-hover')));
  themes.dark['button-primary-hover'] = '#ffffff';
  themes.dark.success = '#666666';
  assert.ok(validateThemeContrast(themes).some((error) => error.includes('success on success-background')));
});

test('light coral component colors meet text and control-boundary contrast requirements', () => {
  const documents = loadTokenDocuments();
  const light = resolveThemeColors(documents.lightTheme, documents);
  assert.deepEqual(validateThemeDocuments(documents), []);

  assert.ok(contrastRatio(light['on-accent']!, light.accent!) >= 4.5);
  assert.ok(contrastRatio(light['accent-text']!, light.background!) >= 4.5);
  assert.ok(contrastRatio(light['accent-text']!, light.surface!) >= 4.5);
  assert.ok(contrastRatio(light.accent!, light.background!) >= 3);
  assert.ok(contrastRatio(light['button-primary-hover']!, light.background!) >= 3);
});

test('fails contrast validation for translucent theme colors', () => {
  const documents = loadTokenDocuments();
  setTokenValueAtPath(documents, 'lightTheme.color.background', {
    colorSpace: 'srgb', components: [1, 1, 1], alpha: 0.5, hex: '#ffffff'
  });

  const errors = validateThemeDocuments(documents);
  assert.ok(errors.some((error) => error.includes('background') && error.includes('must be opaque')));
});

test('ignores translucent non-text roles such as the dialog scrim during contrast resolution', () => {
  const documents = loadTokenDocuments();
  jsonObjectAtPath(documents, 'lightTheme.color').scrim = {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.48, hex: '#000000' }
  };
  jsonObjectAtPath(documents, 'darkTheme.color').scrim = structuredClone(
    tokenDefinitionAtPath(documents, 'lightTheme.color.scrim')
  );

  const colors = resolveThemeColors(documents.lightTheme, documents);
  assert.equal(Object.hasOwn(colors, 'scrim'), false);
  assert.deepEqual(validateThemeDocuments(documents), []);
});

test('checks contrast after resolving a theme reference into the semantic document', () => {
  const documents = loadTokenDocuments();
  setTokenValueAtPath(documents, 'semantic.color.text-primary', '{colors.gray.100}');
  setTokenValueAtPath(documents, 'lightTheme.color.background', '{semantic.color.background}');
  setTokenValueAtPath(documents, 'lightTheme.color.text-primary', '{semantic.color.text-primary}');

  const errors = validateThemeDocuments(documents);
  assert.ok(errors.some((error) => error.includes('light: text-primary on background')));
  assert.ok(errors.every((error) => !error.startsWith('Contrast validation failed:')));
});
