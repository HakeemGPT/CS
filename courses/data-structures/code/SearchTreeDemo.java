/** Keeps the numbers of the lockers that are in use at a sports hall. */
public class SearchTreeDemo {

    public static void main(String[] args) {
        SearchTree<Integer> inUse = new SearchTree<>();
        int[] taken = {52, 27, 71, 14, 38, 60, 85, 33, 64};
        for (int number : taken) {
            inUse.add(number);
        }
        System.out.println(inUse.toList());
        System.out.println("size " + inUse.size() + ", height " + inUse.height());
        System.out.println("contains 64: " + inUse.contains(64)
                + ", contains 45: " + inUse.contains(45));
        System.out.println("add 38 again: " + inUse.add(38));

        int[] givenBack = {27, 60, 14, 99};
        for (int number : givenBack) {
            System.out.println("remove " + number + ": " + inUse.remove(number)
                    + "  " + inUse.toList());
        }
        System.out.println("size " + inUse.size() + ", height " + inUse.height());
    }
}
