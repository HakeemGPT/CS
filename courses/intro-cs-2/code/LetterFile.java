import java.io.*;

/**
   Jumping around a file with RandomAccessFile and seek.
*/
public class LetterFile
{
   public static void main(String[] args) throws IOException
   {
      final int CHAR_SIZE = 2;                    // writeChar uses 2 bytes
      RandomAccessFile file = new RandomAccessFile("letters.dat", "rw");

      for (char c = 'a'; c <= 'z'; c++)
         file.writeChar(c);
      System.out.println(file.length() + " bytes");

      file.seek(CHAR_SIZE * 5);                   // Letter number 5
      System.out.println(file.readChar());
      System.out.println(file.getFilePointer());

      file.seek(CHAR_SIZE * 10);
      System.out.println(file.readChar());

      file.seek(0);
      file.writeChar('A');                        // Overwrites 'a'
      file.seek(0);
      System.out.println(file.readChar());

      file.close();
   }
}
