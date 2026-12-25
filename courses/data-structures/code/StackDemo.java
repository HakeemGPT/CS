import java.util.NoSuchElementException;

/** The Back button of a browser, tried with both stacks. */
public class StackDemo {

    /** Works with any stack: it knows only what SimpleStack promises. */
    public static void tryOut(SimpleStack<String> left) {
        left.push("home");                  // each page is pushed when you leave it
        left.push("courses");
        left.push("stacks");
        System.out.println("Pages left: " + left.size() + ", last one: " + left.peek());
        while (!left.isEmpty()) {
            System.out.println("Back to " + left.pop());
        }
        try {
            left.pop();
        } catch (NoSuchElementException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        System.out.println("ArrayStack");
        tryOut(new ArrayStack<>());
        System.out.println("LinkedStack");
        tryOut(new LinkedStack<>());
    }
}
