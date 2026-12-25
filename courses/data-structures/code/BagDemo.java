/** The same bag class, used for words and for numbers. */
public class BagDemo {
    public static void main(String[] args) {
        Bag<String> words = new ArrayBag<>();
        words.add("tea");
        words.add("milk");
        words.add("tea");
        System.out.println("Words: " + words.size() + ", tea: " + words.count("tea"));

        Bag<Integer> dice = new ArrayBag<>();
        int[] throwsMade = {4, 6, 4, 1};
        for (int t : throwsMade) {
            dice.add(t);
        }
        dice.remove(6);
        System.out.println("Throws: " + dice.size() + ", fours: " + dice.count(4));
    }
}
