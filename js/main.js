import { engineV02 } from "./engines/engine-v02.js";
import { engineV03 } from "./engines/engine-v03.js";
import { engineV04Exp } from "./engines/engine-v04-exp.js";

export const ENGINES = {
    "v0.2.0": engineV02,
    "v0.3.x": engineV03,
    "v0.4.0-exp": engineV04Exp
};

class SimulatorController {
    constructor() {
        this.activeEngineId = "v0.4.0-exp";
        this.statesByEngine = {
            "v0.2.0": engineV02.getDefaultState(),
            "v0.3.x": engineV03.getDefaultState(),
            "v0.4.0-exp": engineV04Exp.getDefaultState()
        };
        this.listeners = new Set();
    }

    getActiveEngine() {
        return ENGINES[this.activeEngineId];
    }

    getActiveState() {
        return this.statesByEngine[this.activeEngineId];
    }

    selectEngine(engineId) {
        if (!ENGINES[engineId]) return;
        this.activeEngineId = engineId;
        this.notify();
    }

    resetActiveState() {
        const engine = this.getActiveEngine();
        this.statesByEngine[this.activeEngineId] = engine.getDefaultState();
        this.notify();
    }

    updateState(mutatorFn) {
        const state = this.getActiveState();
        mutatorFn(state);
        this.notify();
    }

    runCurrentSimulation() {
        const engine = this.getActiveEngine();
        const state = this.getActiveState();
        return engine.simulate(state);
    }

    exportCurrentYaml() {
        const engine = this.getActiveEngine();
        const state = this.getActiveState();
        return engine.toYaml(state);
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    notify() {
        const result = this.runCurrentSimulation();
        for (const listener of this.listeners) {
            listener(this.getActiveEngine(), this.getActiveState(), result);
        }
    }
}

export const simulator = new SimulatorController();
window.herrchtSimulator = simulator; // Facilita inspeção rápida no console do navegador