/** Feeds sorted numbers to an AVL tree and shows its shape after every change. */
public class AvlDemo {
    public static void main(String[] args) {
        AvlTree<Integer> tree = new AvlTree<>();
        for (int number = 10; number <= 70; number += 10) {
            tree.add(number);
            System.out.println("add " + number + ": " + tree + ", height " + tree.height());
        }
        System.out.println("add 40 again: " + tree.add(40) + ", size " + tree.size());

        int[] leaving = {40, 10, 20, 30};
        for (int number : leaving) {
            tree.remove(number);
            System.out.println("remove " + number + ": " + tree + ", height " + tree.height());
        }

        AvlTree<Integer> big = new AvlTree<>();
        for (int number = 1; number <= 1000000; number++) {
            big.add(number);
        }
        System.out.println(big.size() + " sorted numbers, height " + big.height());
    }
}
