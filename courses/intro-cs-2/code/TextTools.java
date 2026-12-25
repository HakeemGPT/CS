/**
   Searches and extracts parts of a String,
   and builds text with StringBuilder.
*/
public class TextTools
{
   public static void main(String[] args)
   {
      String full = "Lina Ahmad Khalil";
      int first = full.indexOf(' ');                        // 4
      int last = full.lastIndexOf(' ');                     // 10
      System.out.println(full.substring(0, first));
      System.out.println(full.substring(first + 1, last));
      System.out.println(full.substring(last + 1));
      System.out.println(full.startsWith("Lina"));
      System.out.println(full.endsWith("khalil"));          // Case matters
      System.out.println(full.replace('a', '*'));           // A modified copy
      System.out.println(full);                             // Unchanged

      // A StringBuilder object can be changed in place.
      StringBuilder number = new StringBuilder("0591234567");
      number.insert(3, '-');
      number.insert(7, '-');
      System.out.println(number);

      StringBuilder squares = new StringBuilder();
      for (int i = 1; i <= 5; i++)
      {
         if (i > 1)
            squares.append(", ");
         squares.append(i * i);
      }
      System.out.println(squares);
      squares.replace(0, 1, "one");
      squares.delete(squares.lastIndexOf(","), squares.length());
      String done = squares.toString();                     // Back to a String
      System.out.println(done);
   }
}
