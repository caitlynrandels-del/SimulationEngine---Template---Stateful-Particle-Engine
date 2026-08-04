/**
 * Core Simulation Engine
 * Handles the state machine (idle -> pulling -> exploding), 
 * particle physics, and rendering loops with fully configurable timings and particle parameters.
 */
class SimulationEngine {
    constructor(config = {}) {
        // Configurable thresholds, physics, state durations, and particle emission counts
        this.config = {
            maxIdleDuration: config.maxIdleDuration || 60,
            pullingDuration: config.pullingDuration || 5.0,
            explodingDuration: config.explodingDuration || 1.5,
            particleCount: config.particleCount || 40,
            particleDrag: config.particleDrag || 0.985,
            gravity: config.gravity || 0.1,
            groundPlaneY: config.groundPlaneY || 1.0,
            bounceRetention: config.bounceRetention || 0.4,
            ...config
        };

        this.state = 'idle'; // states: 'idle', 'pulling', 'exploding'
        this.stateTimer = 0;
        this.particles = [];
        this.coreScale = 1.0;
        this.targetCoreScale = 1.0;
    }

    /**
     * Updates the central state machine and core breathing cycle
     */
    updateStateMachine(deltaTime) {
        this.stateTimer += deltaTime;

        switch (this.state) {
            case 'idle':
                // Gentle pulsing via layered sine waves
                this.targetCoreScale = 1.0 + Math.sin(this.stateTimer * 2) * 0.05 + Math.sin(this.stateTimer * 5) * 0.02;
                if (this.stateTimer >= this.config.maxIdleDuration) {
                    this.transitionTo('pulling');
                }
                break;

            case 'pulling':
                // Smoothly scale up as it charges using configurable duration
                this.targetCoreScale = 1.8;
                if (this.stateTimer >= this.config.pullingDuration) {
                    this.triggerExplosion();
                    this.transitionTo('exploding');
                }
                break;

            case 'exploding':
                // Spike intensity, then settle back to idle using configurable duration
                this.targetCoreScale = 2.5;
                if (this.stateTimer >= this.config.explodingDuration) {
                    this.transitionTo('idle');
                }
                break;
        }

        // Smoothly lerp actual core scale toward target scale
        this.coreScale += (this.targetCoreScale - this.coreScale) * 0.1;
    }

    transitionTo(newState) {
        this.state = newState;
        this.stateTimer = 0;
    }

    /**
     * Triggers an outward burst of ember particles using configurable particleCount
     */
    triggerExplosion() {
        for (let i = 0; i < this.config.particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 4;
            
            this.particles.push({
                x: 0,
                y: 0,
                z: 0,
                vx: Math.cos(angle) * speed,
                vy: (Math.random() - 0.5) * speed,
                vz: Math.sin(angle) * speed,
                life: 1.0,
                maxLife: 1.0 + Math.random() * 0.5,
                type: Math.random() > 0.4 ? 'prey' : 'predator',
                flickerOffset: Math.random() * 100
            });
        }
    }

    /**
     * Updates particle physics, air drag, gravity, and ground bounces
     */
    updateParticles(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];

            // Apply physics
            p.vx *= this.config.particleDrag;
            p.vy -= this.config.gravity * deltaTime;
            p.vz *= this.config.particleDrag;

            p.x += p.vx;
            p.y += p.vy;
            p.z += p.vz;

            // Life drain (Predators burn out ~2.5x faster than prey)
            const drainMultiplier = p.type === 'predator' ? 2.5 : 1.0;
            p.life -= 0.01 * drainMultiplier;

            // Ground plane collision and bounce
            if (p.y < this.config.groundPlaneY) {
                p.y = this.config.groundPlaneY;
                p.vy = -p.vy * this.config.bounceRetention;
            }

            // Remove dead particles
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    /**
     * Main update tick
     */
    tick(deltaTime) {
        this.updateStateMachine(deltaTime);
        this.updateParticles(deltaTime);
    }
}
