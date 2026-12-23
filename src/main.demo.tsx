import { createRoot } from 'react-dom/client';
import DemoApp from './DemoApp';
import { AppWrapper } from './components/common/PageMeta';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <AppWrapper>
    <DemoApp />
  </AppWrapper>
);
