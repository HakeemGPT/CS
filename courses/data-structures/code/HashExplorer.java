/** Shows how a word becomes a hash code, and how a hash code becomes a place in a table. */
public class HashExplorer {

    /** The calculation of String.hashCode(), written out. */
    public static int hashOf(String word) {
        int code = 0;
        for (int i = 0; i < word.length(); i++) {
            code = 31 * code + word.charAt(i);
        }
        return code;
    }

    /** A weaker hash function: adds up the characters. */
    public static int sumOf(String word) {
        int code = 0;
        for (int i = 0; i < word.length(); i++) {
            code = code + word.charAt(i);
        }
        return code;
    }

    /** Returns the place of a code in a table: a number from 0 to places - 1. */
    public static int placeOf(int code, int places) {
        return Math.floorMod(code, places);
    }

    public static void main(String[] args) {
        int places = 11;
        String[] words = {"Lina", "Omar", "Dana", "Hadi", "Amal", "Hebron", "Jericho"};
        System.out.printf("%-8s %12s %6s %6s%n", "Word", "Code", "% 11", "Place");
        for (String word : words) {
            int code = hashOf(word);
            System.out.printf("%-8s %12d %6d %6d%n",
                    word, code, code % places, placeOf(code, places));
        }
        System.out.println("Same as Java: " + (hashOf("Hebron") == "Hebron".hashCode()));

        String[] shuffled = {"stop", "pots", "tops", "post"};
        for (String word : shuffled) {
            System.out.println(word + ": sum " + sumOf(word) + ", code " + hashOf(word));
        }
    }
}
