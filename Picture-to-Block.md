# Picture to Block · Why the cat’s tail changes sides

I built Picture to Block to turn an image into a raised textile printing block. The cat’s tail points right in the original drawing. It has to point left on the face of the block so that pressing it onto fabric brings the tail back to the right.

![Three views of the original cat sample. The tail curls to the right in the artwork, to the left on the rendered block face, and to the right again in the digital impression.](picture-to-block-orientation.png)

**[Rotate the exported cat block](Cat-Printing-Block.stl)**. Look at the face with the raised cat. The base is 4 mm thick and the cat sits 2.2 mm above it.

## Where the reversal happens

I kept the image in its original orientation while it was being edited. The export code mirrors the raised design once when it constructs the 3D block. The default “Shirt impression” view lets someone check how lettering or an asymmetric mark should read before printing.

The middle panel is a render of the exported STL. To check the result, I mapped the raised triangles back to the 200 × 200 artwork grid, then reflected that contact surface as it would land on fabric. It matched the app’s digital impression in all 40,000 cells. An actual ink test would still be needed to see whether the curled tail and small eyes transfer cleanly.

## Try the same example

[Download the original offline app](Picture-to-Block-Offline.zip), extract it, and open `index.html`. Under **Sample artwork**, choose **Cat silhouette**. Switch between **Printing face** and **Shirt impression**, then choose **Download STL** to export the same 108 × 108 × 6.2 mm block using the defaults. The [original calibration plate](PRINT-FIRST-calibration.stl) is also available for testing fine lines, dots, and filled areas.
