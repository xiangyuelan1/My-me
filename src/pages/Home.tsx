import { ChatView } from '@/components/ChatView';
import { DeviceView } from '@/components/DeviceView';
import { ProfileView } from '@/components/ProfileView';
import { RoomView } from '@/components/RoomView';
import { Shell } from '@/components/Shell';
import { WorldView } from '@/components/WorldView';
import { useMvpStore } from '@/store';

export default function Home() {
  const activeView = useMvpStore((state) => state.activeView);

  return (
    <Shell>
      {activeView === 'room' && <RoomView />}
      {activeView === 'chat' && <ChatView />}
      {activeView === 'profile' && <ProfileView />}
      {activeView === 'world' && <WorldView />}
      {activeView === 'device' && <DeviceView />}
    </Shell>
  );
}
