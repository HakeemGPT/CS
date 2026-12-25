import java.util.NoSuchElementException;

/** A list kept as a chain of nodes. Each node knows the node after it. */
public class SinglyLinkedList<T> implements SimpleList<T> {

    /** One item, and the way to the next node. */
    private static class Node<T> {
        private T item;
        private Node<T> next;               // null in the last node

        private Node(T item, Node<T> next) {
            this.item = item;
            this.next = next;
        }
    }

    private Node<T> head = null;            // the first node, or null if the list is empty
    private Node<T> tail = null;            // the last node, or null if the list is empty
    private int size = 0;

    @Override
    public int size() {
        return size;
    }

    @Override
    public boolean isEmpty() {
        return size == 0;
    }

    /** Walks from the head to the node at index. The index must be valid. */
    private Node<T> nodeAt(int index) {
        Node<T> node = head;
        for (int i = 0; i < index; i++) {
            node = node.next;
        }
        return node;
    }

    private void checkIndex(int index) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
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

    /** Puts item before all the others. */
    public void addFirst(T item) {
        head = new Node<>(item, head);
        if (tail == null) {                 // the list was empty
            tail = head;
        }
        size++;
    }

    @Override
    public void add(T item) {
        Node<T> node = new Node<>(item, null);
        if (head == null) {                 // the list was empty
            head = node;
        } else {
            tail.next = node;
        }
        tail = node;
        size++;
    }

    @Override
    public void add(int index, T item) {
        if (index < 0 || index > size) {    // index == size is allowed: add at the end
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        if (index == 0) {
            addFirst(item);
        } else if (index == size) {
            add(item);
        } else {
            Node<T> previous = nodeAt(index - 1);
            Node<T> node = new Node<>(item, null);
            node.next = previous.next;      // first hold on to the rest
            previous.next = node;           // then let go of it
            size++;
        }
    }

    /** Removes the first item and returns it. */
    public T removeFirst() {
        if (head == null) {
            throw new NoSuchElementException("the list is empty");
        }
        T item = head.item;
        head = head.next;
        if (head == null) {                 // the only node has gone
            tail = null;
        }
        size--;
        return item;
    }

    @Override
    public T remove(int index) {
        checkIndex(index);
        if (index == 0) {
            return removeFirst();
        }
        Node<T> previous = nodeAt(index - 1);
        Node<T> removed = previous.next;
        previous.next = removed.next;       // go round the removed node
        if (removed == tail) {              // the last node has gone
            tail = previous;
        }
        size--;
        return removed.item;
    }

    @Override
    public int indexOf(T item) {
        int index = 0;
        Node<T> node = head;
        while (node != null) {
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
        Node<T> node = head;
        while (node != null) {
            text.append(node.item);
            if (node.next != null) {
                text.append(", ");
            }
            node = node.next;
        }
        return text.append("]").toString();
    }
}
