import java.io.*;

/**
   Writes int values to a binary file, then reads them back.
*/
public class BinaryNumbers
{
   public static void main(String[] args) throws IOException
   {
      int[] numbers = { 2, 4, 6, 8, 1297 };

      DataOutputStream out =
         new DataOutputStream(new FileOutputStream("numbers.dat"));
      for (int n : numbers)
         out.writeInt(n);                                // 4 bytes each
      out.close();

      File f = new File("numbers.dat");
      System.out.println("File size: " + f.length() + " bytes");

      DataInputStream in =
         new DataInputStream(new FileInputStream("numbers.dat"));
      boolean done = false;
      while (!done)
      {
         try
         {
            System.out.print(in.readInt() + " ");
         }
         catch (EOFException e)                           // End of the file
         {
            done = true;
         }
      }
      in.close();
      System.out.println();
      System.out.println("Done.");
   }
}
