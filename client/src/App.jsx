import Landing from './components/Landing';
import Cosmos from './components/Cosmos';
import useGameStore from './store/useGameStore';
import './index.css';

export default function App() {
  const localUser = useGameStore((s) => s.localUser);
  const setLocalUser = useGameStore((s) => s.setLocalUser);
  const setJoined = useGameStore((s) => s.setJoined);
  const setOnlineCount = useGameStore((s) => s.setOnlineCount);
  const setRemotePlayers = useGameStore((s) => s.setRemotePlayers);

  const handleJoin = (response) => {
    // Set local user from server response
    setLocalUser(response.user);
    setJoined(true);
    setOnlineCount(response.onlineCount);

    // Set existing remote players
    if (response.users && response.users.length > 0) {
      setRemotePlayers(response.users);
    }
  };

  return (
    <>
      {!localUser ? (
        <Landing onJoin={handleJoin} />
      ) : (
        <Cosmos />
      )}
    </>
  );
}
