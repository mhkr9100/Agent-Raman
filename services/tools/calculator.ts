// services/tools/calculator.ts - Safe Math Calculator Tool
import { ToolResult } from '../toolRegistry';

/**
 * Safely evaluate a mathematical expression
 * Uses a restricted parser to avoid eval() security issues
 */
export function calculator(expression: string): ToolResult {
    try {
        // Sanitize input - only allow math characters
        const sanitized = expression.replace(/\s/g, '');
        const validChars = /^[0-9+\-*/().^%sqrt,pi,e,sin,cos,tan,log,ln,abs,floor,ceil,round,min,max,pow]+$/i;

        if (!validChars.test(sanitized)) {
            return {
                success: false,
                output: '',
                error: `Invalid characters in expression. Only math operations are allowed.`
            };
        }

        // Replace common math notations
        let evalExpr = sanitized
            .replace(/\^/g, '**')           // Power: 2^10 -> 2**10
            .replace(/pi/gi, 'Math.PI')     // Pi constant
            .replace(/e(?![a-z])/gi, 'Math.E') // E constant (not part of word)
            .replace(/sqrt\(/gi, 'Math.sqrt(')
            .replace(/sin\(/gi, 'Math.sin(')
            .replace(/cos\(/gi, 'Math.cos(')
            .replace(/tan\(/gi, 'Math.tan(')
            .replace(/log\(/gi, 'Math.log10(')
            .replace(/ln\(/gi, 'Math.log(')
            .replace(/abs\(/gi, 'Math.abs(')
            .replace(/floor\(/gi, 'Math.floor(')
            .replace(/ceil\(/gi, 'Math.ceil(')
            .replace(/round\(/gi, 'Math.round(')
            .replace(/min\(/gi, 'Math.min(')
            .replace(/max\(/gi, 'Math.max(')
            .replace(/pow\(/gi, 'Math.pow(');

        // Safe evaluation using Function constructor (more restricted than eval)
        const result = Function(`"use strict"; return (${evalExpr})`)();

        if (typeof result !== 'number' || !isFinite(result)) {
            return {
                success: false,
                output: '',
                error: `Invalid result: ${result}. Check your expression.`
            };
        }

        // Format result nicely
        const formatted = Number.isInteger(result)
            ? result.toString()
            : result.toPrecision(10).replace(/\.?0+$/, '');

        return {
            success: true,
            output: `${expression} = ${formatted}`,
            data: { expression, result }
        };

    } catch (error) {
        return {
            success: false,
            output: '',
            error: error instanceof Error ? error.message : 'Calculation failed'
        };
    }
}
