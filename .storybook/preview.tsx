import type {Preview} from '@storybook/react-vite';
import '../src/base.css';
import css from '../src/tokens.css?raw';

// tokens.css の値を、全ストーリーの Controls に「Tokens」として並べる。
// 変えた値はその場で反映される。気に入ったら tokens.css に書き写す
const tokens = [...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => ({name, value}));

export default {
  args: Object.fromEntries(tokens.map(t => [t.name, t.value])),
  argTypes: Object.fromEntries(tokens.map(t => [t.name, {
    control: t.value.startsWith('#') ? 'color' : 'text',
    table: {category: 'Tokens'},
  }])),
  decorators: [(Story, {args}) => {
    for (const {name} of tokens) document.documentElement.style.setProperty(name, String(args[name]));
    return <Story />;
  }],
  parameters: {
    layout: 'fullscreen',
    backgrounds: {disable: true},
    controls: {sort: 'none'},
    options: {storySort: {order: ['Screens', 'Components']}},
  },
  initialGlobals: {viewport: {value: 'mobile2'}},
} satisfies Preview;
