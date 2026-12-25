/** Checks whether the brackets in a text match. */
public class BracketChecker {

    /** Returns true if every bracket is closed by one of its own kind,
        the one opened last being closed first. Other characters are ignored. */
    public static boolean isBalanced(String text) {
        SimpleStack<Character> open = new ArrayStack<>();   // opened and not yet closed
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c == '(' || c == '[' || c == '{') {
                open.push(c);
            } else if (c == ')' || c == ']' || c == '}') {
                if (open.isEmpty() || !matches(open.pop(), c)) {
                    return false;
                }
            }
        }
        return open.isEmpty();                              // is anything still open?
    }

    private static boolean matches(char left, char right) {
        return (left == '(' && right == ')')
            || (left == '[' && right == ']')
            || (left == '{' && right == '}');
    }

    public static void main(String[] args) {
        String[] tests = {"{ (a + b] * c }", "{ (a + b) * c[i] }", "f(x))", "((a + b)", ""};
        for (String test : tests) {
            System.out.println("\"" + test + "\" " + isBalanced(test));
        }
    }
}
