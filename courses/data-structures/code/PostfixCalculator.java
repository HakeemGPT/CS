/** Works out expressions such as "6 2 3 + *", in which each operator follows its numbers. */
public class PostfixCalculator {

    /** Returns the value. Numbers and operators must be separated by spaces.
        Throws IllegalArgumentException if the expression is not correct postfix. */
    public static int evaluate(String expression) {
        SimpleStack<Integer> numbers = new ArrayStack<>();
        for (String token : expression.trim().split("\\s+")) {
            if (isOperator(token)) {
                if (numbers.size() < 2) {
                    throw new IllegalArgumentException("two numbers needed before " + token);
                }
                int right = numbers.pop();          // pushed last, so it is the right one
                int left = numbers.pop();
                numbers.push(apply(token, left, right));
            } else {
                numbers.push(Integer.parseInt(token));
            }
        }
        if (numbers.size() != 1) {
            throw new IllegalArgumentException("operators missing: " + numbers.size() + " numbers left");
        }
        return numbers.pop();
    }

    private static boolean isOperator(String token) {
        return token.equals("+") || token.equals("-") || token.equals("*") || token.equals("/");
    }

    private static int apply(String operator, int left, int right) {
        switch (operator) {
            case "+": return left + right;
            case "-": return left - right;
            case "*": return left * right;
            default:  return left / right;          // whole-number division
        }
    }

    public static void main(String[] args) {
        String[] tests = {"6 2 3 + *", "8 2 /", "4 2 + 3 * 8 2 / -", "5 +", "5 6"};
        for (String test : tests) {
            try {
                System.out.println(test + " = " + evaluate(test));
            } catch (IllegalArgumentException e) {
                System.out.println(test + " : " + e.getMessage());
            }
        }
    }
}
