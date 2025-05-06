
/**
 * Represents a document from the EU law.
 */
export interface EuLawDocument {
  /**
   * The ID of the EU law document.
   */
  id: string;
  /**
   * The title of the EU law document.
   */
  title: string;
  /**
   * The content of the EU law document.
   */
  content: string;
  /**
   * The type of the EU law document.
   */
  type: string;
  /**
   * The subjects of the EU law document.
   */
  subjects: string;
  /**
   * Probabilities that the document contains a certain moral foundation according to eMFD
   */
  care_p: number;
  fairness_p: number;
  loyalty_p: number;
  authority_p: number;
  sanctity_p: number;
}

/**
 * Asynchronously retrieves an EU law document by its ID.
 *
 * @param id The ID of the EU law document to retrieve.
 * @returns A promise that resolves to an EuLawDocument object.
 */
export async function getEuLawDocument(id: string): Promise<EuLawDocument> {
  try {
    const response = await fetch(`/api/get-document/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch document: ${response.statusText}`);
    }
    const data: EuLawDocument = await response.json();
    console.log("Loaded document " + data.id);
    return data;
  } catch (error) {
    console.error("Error fetching document:", error);
    throw error; // Re-throw the error to be handled by the caller
  }
}



