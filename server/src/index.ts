import './env';

import { EVENT_CLIENT } from '@vexell/witgames-proto/socket';

import { subscribeCommonActions } from '@vexell/witgames-server/dist/actions';

import { checkFriendGame } from '@vexell/witgames-server/dist/actions/game-check-friend-game';
import { gameContinue } from '@vexell/witgames-server/dist/actions/game-continue';
import { leaveGame } from '@vexell/witgames-server/dist/actions/game-leave';
import { playerReady } from '@vexell/witgames-server/dist/actions/game-player-ready';
import { startNewGame } from '@vexell/witgames-server/dist/actions/game-start-new';
import { gameUseHelper } from '@vexell/witgames-server/dist/actions/game-use-helper';
import { gameAnswer } from '@vexell/witgames-server/dist/actions/game-answer';
import { gameNewRound } from '@vexell/witgames-server/dist/actions/game-new-round';

import { startGameServer } from '@vexell/witgames-server/dist/server';
import { logInfo, log } from '@vexell/witgames-server/dist/utils/log';

import { SinglePlayground } from '@vexell/witgames-server/dist/process/playground/trivia/single';
import { TrainingPlayground } from '@vexell/witgames-server/dist/process/playground/trivia/training';
import { ITriviaPlayground } from '@vexell/witgames-server/dist/process/playground/trivia/types';

import { fetchAndUpdateQuestion } from '@vexell/witgames-server/dist/commands';

import { UmnikMultiplayer } from './playground/multiplayer';

const ONE_MINUTE = 60000;

startGameServer<ITriviaPlayground>({
    SinglePlayground,
    MultiplayerPlayground: UmnikMultiplayer,
    TrainingPlayground,
    allowedOrigins: ['https://play.umnikgame.ru'],
    actions: (props) => {
        const unsubscribeCommonActions = subscribeCommonActions<ITriviaPlayground>(props);

        const actionStartNewGame = startNewGame.bind(null, props);
        const actionLeaveGame = leaveGame.bind(null, props);
        const actionPlayerReady = playerReady.bind(null, props);
        const actionGameUseHelper = gameUseHelper.bind(null, props);
        const actionGameContinue = gameContinue.bind(null, props);
        const actionCheckFriendGame = checkFriendGame.bind(null, props);
        const actionUserAnswer = gameAnswer.bind(null, props);
        const actionGameNewRound = gameNewRound.bind(null, props);

        props.socket.on(EVENT_CLIENT.GAME_START_NEW, actionStartNewGame);
        props.socket.on(EVENT_CLIENT.GAME_LEAVE, actionLeaveGame);
        props.socket.on(EVENT_CLIENT.GAME_PLAYER_READY, actionPlayerReady);
        props.socket.on(EVENT_CLIENT.GAME_CHECK_FRIEND_GAME, actionCheckFriendGame);
        props.socket.on(EVENT_CLIENT.GAME_USE_HELPER, actionGameUseHelper);
        props.socket.on(EVENT_CLIENT.GAME_CONTINUE, actionGameContinue);
        props.socket.on(EVENT_CLIENT.GAME_SEND_ANSWER, actionUserAnswer);
        props.socket.on(EVENT_CLIENT.GAME_NEW_ROUND, actionGameNewRound);

        return () => {
            unsubscribeCommonActions();

            props.socket.off(EVENT_CLIENT.GAME_START_NEW, actionStartNewGame);
            props.socket.off(EVENT_CLIENT.GAME_LEAVE, actionLeaveGame);
            props.socket.off(EVENT_CLIENT.GAME_PLAYER_READY, actionPlayerReady);
            props.socket.off(EVENT_CLIENT.GAME_CHECK_FRIEND_GAME, actionCheckFriendGame);
            props.socket.off(EVENT_CLIENT.GAME_USE_HELPER, actionGameUseHelper);
            props.socket.off(EVENT_CLIENT.GAME_CONTINUE, actionGameContinue);
            props.socket.off(EVENT_CLIENT.GAME_SEND_ANSWER, actionUserAnswer);
            props.socket.off(EVENT_CLIENT.GAME_NEW_ROUND, actionGameNewRound);
        };
    },
    initApplication: async () => {
        await fetchAndUpdateQuestion();
    },
    onServerReady: () => {
        logInfo('Server Umnik started and listen connections');

        setInterval(() => {
            log('Command: Update questions in memory');
            fetchAndUpdateQuestion();
        }, ONE_MINUTE * 30);
    },
});
