import { EVENT_SERVER, type EVENT_SERVER_PROPS } from '@vexell/witgames-proto/socket';

import type { BasePlayground } from '@vexell/witgames-server/dist/process/playground/trivia/base';
import { MultiplayerPlayground } from '@vexell/witgames-server/dist/process/playground/trivia/multiplayer';
import type { ITriviaPlayground } from '@vexell/witgames-server/dist/process/playground/trivia/types';
import type { IPlaygroundConstructor } from '@vexell/witgames-server/dist/types';
import type { Socket } from '@vexell/witgames-server/dist/utils/socket';

/**
 * Library class is exported as a plain constructor type. Expose base class members
 * (emitToRoom, isStarted, ...) to the subclass
 */
const TriviaMultiplayerPlayground = MultiplayerPlayground as unknown as new (
    ...args: ConstructorParameters<IPlaygroundConstructor<ITriviaPlayground>>
) => BasePlayground;

/**
 * Umnik multiplayer: random opponent (or bot) and game with a friend by pin.
 * Fixes library behaviour the web client depends on.
 * Declared abstract for TypeScript only: abstract members are implemented by the library class.
 */
abstract class UmnikMultiplayerPlayground extends TriviaMultiplayerPlayground {
    // Players scores (won rounds) before the latest round. Used to detect round winner
    private lastScores = { first: 0, second: 0 };

    /**
     * Opponent connected and both players got GAME_NEW. Mark game as started right away,
     * so if somebody leaves during the countdown the other player receives GAME_DISCONNECT
     * (library destroys not started games silently and the client hangs on the countdown).
     * Timer is still started on GAME_PLAYER_READY.
     */
    public startMultiplayerGame(socketOpponent: Socket) {
        super.startMultiplayerGame(socketOpponent);
        this.isStarted = true;
    }

    protected emitToRoom<Type extends keyof EVENT_SERVER_PROPS>(
        ev: Type,
        params: EVENT_SERVER_PROPS[Type]
    ) {
        if (ev === EVENT_SERVER.GAME_ROUND_COMPLETED) {
            const data = params as EVENT_SERVER_PROPS[EVENT_SERVER.GAME_ROUND_COMPLETED];

            // Library sends `isRoundWinner` of the second user compared with the owner id
            const result: EVENT_SERVER_PROPS[EVENT_SERVER.GAME_ROUND_COMPLETED] = {
                firstUser: {
                    ...data.firstUser,
                    isRoundWinner: data.firstUser.score > this.lastScores.first,
                },
                secondUser: {
                    ...data.secondUser,
                    isRoundWinner: data.secondUser.score > this.lastScores.second,
                },
            };

            this.lastScores = { first: data.firstUser.score, second: data.secondUser.score };

            super.emitToRoom(ev, result as EVENT_SERVER_PROPS[Type]);
            return;
        }

        super.emitToRoom(ev, params);
    }
}

export const UmnikMultiplayer =
    UmnikMultiplayerPlayground as unknown as IPlaygroundConstructor<ITriviaPlayground>;
