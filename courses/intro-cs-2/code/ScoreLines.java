import java.util.ArrayList;

/**
   Splits lines of comma-separated scores into tokens,
   converts them with wrapper classes, and shows autoboxing.
*/
public class ScoreLines
{
   public static void main(String[] args)
   {
      String[] lines = { "Lina,87,79,91", "Omar,72,80,77", "Sara,94,92,81" };

      for (String line : lines)
      {
         String[] tokens = line.split(",");
         int total = 0;
         for (int i = 1; i < tokens.length; i++)
            total += Integer.parseInt(tokens[i]);
         double average = (double) total / (tokens.length - 1);
         System.out.printf("%s: %.1f%n", tokens[0], average);
      }

      ArrayList<Integer> best = new ArrayList<>();
      best.add(91);                                         // Autoboxing
      best.add(80);
      int top = best.get(0);                                // Unboxing
      System.out.println(top + best.get(1));

      System.out.println(Integer.toBinaryString(13));
      System.out.println(Integer.toHexString(255));
      System.out.println(Integer.MAX_VALUE);
      System.out.println(Double.parseDouble("2.5") * 2);
      System.out.println(Integer.toString(42) + 1);         // String + int
   }
}
