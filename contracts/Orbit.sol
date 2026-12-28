// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// Crates are integer units. Port 0 is the station. Ports 1..3 supply ice, fuel and food.
contract Orbit {
    struct Board {
        uint8 level;
        uint8 turns;
        uint16 points;
        uint8[2] site;
        uint8[3][2] cargo;
        uint8[3] demand;
        uint8[3] delivered;
        // One berth per pair of turns. 0 open, 1/2 reserved, 3 used, 4 closed.
        uint8[6] berth;
        uint8 bonuses;
        bool won;
    }
    Board private b;
    bool private initialized;
    event Settled(uint8 indexed turn, uint8 pilot, uint8 action, uint8 arg, uint8 amount, uint16 score);

    function start(uint8 level) external {
        require(!initialized && level < 3, "Invalid mission");
        initialized = true;
        b.level = level;
        b.site = [1, 2];
        b.cargo[0][0] = 1;
        b.cargo[1][1] = 1;
        if (level == 0) b.demand = [2, 2, 2];
        if (level == 1) {
            b.demand = [3, 2, 3];
            b.berth[1] = 4;
            b.berth[5] = 4;
        }
        if (level == 2) {
            b.demand = [3, 3, 3];
            b.berth[0] = 4;
            b.berth[2] = 4;
            b.berth[4] = 4;
        }
    }

    function board() external view returns (Board memory) { return b; }

    function total(uint8 p) private view returns (uint8) {
        return b.cargo[p][0] + b.cargo[p][1] + b.cargo[p][2];
    }

    function load(uint8 p, uint8 n) private {
        require(b.site[p] > 0, "Station has no exports");
        require(n > 0 && n <= 3 && total(p) + n <= 3, "Hold capacity is three");
        b.cargo[p][b.site[p]-1] += n;
    }

    function dock(uint8 p, uint8 cycle) private {
        uint8 slot = b.berth[cycle];
        require(slot != 4, "Arrival window closed");
        require(slot == 0 || slot == p+1, "Berth already claimed");
        uint8 used;
        bool complete = true;
        for (uint8 i; i < 3; ++i) {
            uint8 n = b.cargo[p][i];
            uint8 need = b.demand[i] - b.delivered[i];
            used += n < need ? n : need;
            b.delivered[i] += n < need ? n : need;
            b.cargo[p][i] = 0;
            if (b.delivered[i] < b.demand[i]) complete = false;
        }
        require(used != 0, "No requested cargo aboard");
        b.berth[cycle] = 3;
        b.points += uint16(used)*100;
        if (slot != 0) {
            b.points += 40;
            ++b.bonuses;
        }
        if (complete) {
            b.won = true;
            b.points += uint16(12-b.turns)*15;
        }
    }

    function move(uint8 turn, uint8 p, uint8 action, uint8 arg, uint8 amount) external {
        require(initialized && b.turns < 12 && !b.won, "Launch window ended");
        require(turn == b.turns+1 && p == b.turns%2, "Wrong turn or dispatcher");
        uint8 cycle = b.turns / 2;
        ++b.turns;
        if (action == 0) { // Fly and collect a manifest, or dock.
            require(arg <= 3 && arg != b.site[p], "Choose another port");
            b.site[p] = arg;
            if (arg == 0) {
                require(amount == 0, "Dock unloads the whole hold");
                dock(p, cycle);
            } else if (amount != 0) load(p, amount);
        } else if (action == 1) {
            require(arg == b.site[p], "Wrong supply port");
            load(p, amount);
        } else if (action == 2) {
            require(amount == 0 && arg > cycle && arg < 6, "Pick a future window");
            require(b.berth[arg] == 0, "Berth already claimed or closed");
            b.berth[arg] = p+1;
        } else if (action == 3) { // Give arg, optionally take amount in exchange.
            uint8 other = 1-p;
            require(b.site[p] == b.site[other], "Meet at the same port");
            require(arg >= 1 && arg <= 3 && amount <= 3 && arg != amount, "Invalid swap");
            require(b.cargo[p][arg-1] > 0, "Missing outgoing cargo");
            if (amount != 0) {
                require(b.cargo[other][amount-1] > 0, "Missing return cargo");
                --b.cargo[other][amount-1];
                ++b.cargo[p][amount-1];
            } else require(total(other) < 3, "Receiving hold full");
            --b.cargo[p][arg-1];
            ++b.cargo[other][arg-1];
        } else require(action == 4 && arg == 0 && amount == 0, "Invalid command");
        emit Settled(turn, p, action, arg, amount, b.points);
    }
}
