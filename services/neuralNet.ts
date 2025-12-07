
// A handcrafted Neural Network with 1 hidden layer
// Implements Forward Propagation and Backpropagation (Gradient Descent)

export class NeuralNetwork {
    inputNodes: number;
    hiddenNodes: number;
    outputNodes: number;
    weightsIH: number[][]; // Weights: Input -> Hidden
    weightsHO: number[][]; // Weights: Hidden -> Output
    biasH: number[];       // Biases: Hidden Layer
    biasO: number[];       // Biases: Output Layer
    learningRate: number;

    constructor(input_nodes: number, hidden_nodes: number, output_nodes: number) {
        this.inputNodes = input_nodes;
        this.hiddenNodes = hidden_nodes;
        this.outputNodes = output_nodes;
        this.learningRate = 0.1;

        // Initialize weights and biases with random values between -1 and 1
        this.weightsIH = Array(this.hiddenNodes).fill(0).map(() => 
            Array(this.inputNodes).fill(0).map(() => Math.random() * 2 - 1)
        );
        this.weightsHO = Array(this.outputNodes).fill(0).map(() => 
            Array(this.hiddenNodes).fill(0).map(() => Math.random() * 2 - 1)
        );
        this.biasH = Array(this.hiddenNodes).fill(0).map(() => Math.random() * 2 - 1);
        this.biasO = Array(this.outputNodes).fill(0).map(() => Math.random() * 2 - 1);
    }

    // Sigmoid Activation Function: 1 / (1 + e^-x)
    sigmoid(x: number): number {
        return 1 / (1 + Math.exp(-x));
    }

    // Derivative of Sigmoid for Backpropagation: y * (1 - y)
    dsigmoid(y: number): number {
        return y * (1 - y);
    }

    // Train the network using Backpropagation
    train(input_array: number[], target_array: number[]) {
        // --- FORWARD PASS ---

        // 1. Calculate Hidden Layer outputs
        // H = Sigmoid(Weights_IH * Input + Bias_H)
        let hidden = this.weightsIH.map((row, i) => 
            this.sigmoid(row.reduce((sum, weight, j) => sum + weight * input_array[j], 0) + this.biasH[i])
        );

        // 2. Calculate Output Layer outputs
        // O = Sigmoid(Weights_HO * Hidden + Bias_O)
        let outputs = this.weightsHO.map((row, i) => 
            this.sigmoid(row.reduce((sum, weight, j) => sum + weight * hidden[j], 0) + this.biasO[i])
        );

        // --- BACKWARD PASS (Backpropagation) ---

        // 3. Calculate Output Errors (Target - Output)
        let output_errors = target_array.map((t, i) => t - outputs[i]);

        // 4. Calculate Gradients for Output Layer
        // Gradient = LearningRate * Error * dSigmoid(Output)
        let gradients = outputs.map((o, i) => output_errors[i] * this.dsigmoid(o) * this.learningRate);

        // 5. Adjust Weights Hidden->Output (Delta Weights)
        // Delta = Gradient * Hidden_Transpose
        this.weightsHO = this.weightsHO.map((row, i) => 
            row.map((w, j) => w + gradients[i] * hidden[j])
        );
        // Adjust Output Biases
        this.biasO = this.biasO.map((b, i) => b + gradients[i]);

        // 6. Calculate Hidden Layer Errors
        // Hidden Error = Transpose(Weights_HO) * Output Errors
        let hidden_errors = hidden.map((_, i) => 
            this.weightsHO.reduce((sum, row, j) => sum + row[i] * output_errors[j], 0)
        );

        // 7. Calculate Gradients for Hidden Layer
        let hidden_gradients = hidden.map((h, i) => hidden_errors[i] * this.dsigmoid(h) * this.learningRate);

        // 8. Adjust Weights Input->Hidden
        this.weightsIH = this.weightsIH.map((row, i) => 
            row.map((w, j) => w + hidden_gradients[i] * input_array[j])
        );
        // Adjust Hidden Biases
        this.biasH = this.biasH.map((b, i) => b + hidden_gradients[i]);
    }

    // Predict category for new data
    predict(input_array: number[]): number[] {
        // Feedforward
        let hidden = this.weightsIH.map((row, i) => 
            this.sigmoid(row.reduce((sum, weight, j) => sum + weight * input_array[j], 0) + this.biasH[i])
        );
        let outputs = this.weightsHO.map((row, i) => 
            this.sigmoid(row.reduce((sum, weight, j) => sum + weight * hidden[j], 0) + this.biasO[i])
        );
        return outputs;
    }
}
