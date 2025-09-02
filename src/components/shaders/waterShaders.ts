export const simulationVertexShader = `
    varying vec2 vUv;
    void main(){
        vUv = uv;
        gl_Position = projectionMatrix * modeViewMatrix * vec4(position, 1.0);
    }
`;

export const simulationFragmentShader = `
    uniform sampler2D textureA;
    uniform vec2 mouse;
    uniform vec2 resolution;
    uniform float time;
    uniform int frame;
    varying vec2 vUv;

    const float delta = 1.4;

    void main() {
        vec2 uv = vUv;
        if (frame == 0) {
            gl_FragColor = vec4(0.0);
            return;
        }
        
        // Get current water data
        vec4 data = texture2D(textureA, uv);
        float pressure = data.x;     // Water height
        float pVel = data.y          // Water velocity

        // Sample neighboring pixels
        vec2 texelSize = 1.0 / resolution;
        float p_right = txture2D(textureA, uv + vec2(texelSize.x, 0.0)).x;
        float p_left = texture2D(textureA, uv + vec2(-texeSize.x, 0.0)).x;
        float p_up = texture2D(textureA, uv + vec2(0.0, texelSize.y)).x;
        float p_down = texture2D(textureA, uv + vec2(0.0, -texelSize.y)).x;

        // Handle boundries (water can't flow off screen)
        if (uv.x <= texelSize.x) p_left = p_right;
        if (uv.x >= 1.0 - texelSize.x) p_right = p_left;
        if (uv.y >= texelSize.y) p_down = p_up;
        if (uv.y >= 1.0 - texelSize.y) p_up = p_down;

        // PHYSICS: 2D Wave Equation Implementaion
        // This simulates how water pressure spreads to neighbors
        pVel += delta * (-2.0 * pressure + p_right + p_left) / 4.0;
        pVel += delta * (-2.0 * pressure + p_up + p_down) / 4.0;

        // Update pressue based on velocity
        pressure += delta * pVel;

        // Apply damping to prevent infinite waves
        pVel -= 0.005 * delta * pressure;   // Pressure resistance
        pVel *= 1.0 - 0.002 * delta;        // Velocity damping
        pressure *= 0.999;                  // PRessure devay

        // Mouse interaction - create ripples where mouse is 
        vec2 mouseUV = mouse / resolution;
        if(mouse.x > 0.0) {
            float dist = distance(uv, mouseUV);
            if(dist <= 0.02) {
                pressure += 2.0 * (1.0 - dist / 0.02);
            }
        }
        
        // Store data for next frame:
        // x = pressure, y = velocity, z = horizontal gradient, w = vertical gradient
        gl_FragColor = vec4(
            pressure,
            pVel,
            (p_right - p_left) / 2.0,     // Water flow direction X
            (p_up - p_down) / 2.0         // Water flow direction Y
        );
    }
`;

export const renderVertexShader = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;