import java.util.NoSuchElementException;

/** Players who take turns, kept in a circle of nodes. */
public class TurnCircle<T> {

    private static class Node<T> {
        private T item;
        private Node<T> next;               // never null: the last node leads to the first
    }

    private Node<T> last = null;            // last.next has the turn; null if nobody is here
    private int size = 0;

    public int size() {
        return size;
    }

    /** Lets item join. Its turn comes after everybody else's. */
    public void add(T item) {
        Node<T> node = new Node<>();
        node.item = item;
        if (last == null) {
            node.next = node;               // alone: a circle of one
        } else {
            node.next = last.next;
            last.next = node;
        }
        last = node;
        size++;
    }

    /** Returns the item whose turn it is. */
    public T current() {
        if (last == null) {
            throw new NoSuchElementException("nobody is in the circle");
        }
        return last.next.item;
    }

    /** Gives the turn to the next one. */
    public void advance() {
        if (last != null) {
            last = last.next;
        }
    }

    /** Takes out the item whose turn it is. The turn goes to the one after it. */
    public T removeCurrent() {
        if (last == null) {
            throw new NoSuchElementException("nobody is in the circle");
        }
        Node<T> removed = last.next;
        if (removed == last) {              // it was the only one
            last = null;
        } else {
            last.next = removed.next;
        }
        size--;
        return removed.item;
    }

    /** A counting-out game: every third player leaves until one is left. */
    public static void main(String[] args) {
        TurnCircle<String> circle = new TurnCircle<>();
        String[] players = {"Amal", "Basel", "Dana", "Hadi", "Lina"};
        for (String name : players) {
            circle.add(name);
        }
        while (circle.size() > 1) {
            circle.advance();
            circle.advance();
            System.out.println(circle.removeCurrent() + " leaves");
        }
        System.out.println(circle.current() + " wins");
    }
}
