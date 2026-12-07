/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { NavigationShell } from './components/NavigationShell';
import { OffersView } from './components/OffersView';
import { ProfileView } from './components/ProfileView';
import { QRView } from './components/QRView';
import { WorkflowModalHost } from './components/WorkflowModalHost';
import { useWallet, WalletProvider } from './context/WalletContext';

function MoMoAppContent() {
  const { activeTab } = useWallet();

  return (
    <NavigationShell>
      {activeTab === 'home' && <HomeView />}
      {activeTab === 'offers' && <OffersView />}
      {activeTab === 'qr' && <QRView />}
      {activeTab === 'history' && <HistoryView />}
      {activeTab === 'profile' && <ProfileView />}
      <WorkflowModalHost />
    </NavigationShell>
  );
}

export default function App() {
  return (
    <WalletProvider>
      <MoMoAppContent />
    </WalletProvider>
  );
}
