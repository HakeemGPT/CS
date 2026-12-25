import java.util.NoSuchElementException;

/** A list of nodes linked in both directions, between two sentinel nodes that hold no item. */
public class DoublyLinkedList<T> implements SimpleList<T> {

    /** One item, and the way to both neighbours. */
    private static class Node<T> {
        private T item;
        private Node<T> prev;
        private Node<T> next;

        private Node(T item, Node<T> prev, Node<T> next) {
            this.item = item;
            this.prev = prev;
            this.next = next;
        }
    }

    private final Node<T> front = new Node<>(null, null, null);   // stands before the first item
    private final Node<T> back = new Node<>(null, null, null);    // stands after the last item
    private int size = 0;

    public DoublyLinkedList() {
        front.next = back;
        back.prev = front;
    }

    @Override
    public int size() {
        return size;
    }

    @Override
    public boolean isEmpty() {
        return size == 0;
    }

    /** Returns the node at index, walking from the nearer end.
        For index == size it returns the sentinel back. */
    private Node<T> nodeAt(int index) {
        Node<T> node;
        if (index < size / 2) {
            node = front.next;
            for (int i = 0; i < index; i++) {
                node = node.next;
            }
        } else {
            node = back;
            for (int i = size; i > index; i--) {
                node = node.prev;
            }
        }
        return node;
    }

    private void checkIndex(int index) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
    }

    /** Puts item directly before place. place may be back, but not front. */
    private void insertBefore(Node<T> place, T item) {
        Node<T> node = new Node<>(item, place.prev, place);   // two links of the new node
        place.prev.next = node;                               // the node before
        place.prev = node;                                    // the node after
        size++;
    }

    /** Takes node out of the chain and returns its item. node must not be a sentinel. */
    private T unlink(Node<T> node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
        size--;
        return node.item;
    }

    @Override
    public T get(int index) {
        checkIndex(index);
        return nodeAt(index).item;
    }

    @Override
    public void set(int index, T item) {
        checkIndex(index);
        nodeAt(index).item = item;
    }

    public void addFirst(T item) {
        insertBefore(front.next, item);
    }

    @Override
    public void add(T item) {
        insertBefore(back, item);
    }

    @Override
    public void add(int index, T item) {
        if (index < 0 || index > size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        insertBefore(nodeAt(index), item);
    }

    /** Removes the first item and returns it. */
    public T removeFirst() {
        if (size == 0) {
            throw new NoSuchElementException("the list is empty");
        }
        return unlink(front.next);
    }

    /** Removes the last item and returns it. */
    public T removeLast() {
        if (size == 0) {
            throw new NoSuchElementException("the list is empty");
        }
        return unlink(back.prev);
    }

    @Override
    public T remove(int index) {
        checkIndex(index);
        return unlink(nodeAt(index));
    }

    /** Removes every item equal to item, in one walk. Returns how many there were. */
    public int removeAll(T item) {
        int removed = 0;
        Node<T> node = front.next;
        while (node != back) {
            if (node.item.equals(item)) {
                unlink(node);
                removed++;
            }
            node = node.next;               // an unlinked node still knows its next
        }
        return removed;
    }

    @Override
    public int indexOf(T item) {
        int index = 0;
        Node<T> node = front.next;
        while (node != back) {
            if (node.item.equals(item)) {
                return index;
            }
            node = node.next;
            index++;
        }
        return -1;
    }

    /** Returns the items in order, for example [Amal, Dana]. */
    @Override
    public String toString() {
        StringBuilder text = new StringBuilder("[");
        Node<T> node = front.next;
        while (node != back) {
            text.append(node.item);
            if (node.next != back) {
                text.append(", ");
            }
            node = node.next;
        }
        return text.append("]").toString();
    }
}
