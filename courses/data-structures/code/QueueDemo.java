import java.util.NoSuchElementException;

/** Documents waiting for a printer, tried with both queues. */
public class QueueDemo {

    /** Works with any queue: it knows only what SimpleQueue promises. */
    public static void tryOut(SimpleQueue<String> waiting) {
        waiting.enqueue("essay");
        waiting.enqueue("photo");
        waiting.enqueue("map");
        System.out.println("Waiting: " + waiting.size() + ", next: " + waiting.peek());
        System.out.println("Printing " + waiting.dequeue());
        waiting.enqueue("ticket");          // arrives while the printer is working
        while (!waiting.isEmpty()) {
            System.out.println("Printing " + waiting.dequeue());
        }
        try {
            waiting.dequeue();
        } catch (NoSuchElementException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        System.out.println("CircularQueue");
        tryOut(new CircularQueue<>());
        System.out.println("LinkedQueue");
        tryOut(new LinkedQueue<>());
    }
}
