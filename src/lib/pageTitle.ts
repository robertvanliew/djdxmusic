/** Search results cut titles at about 60 characters: the first version that fits wins, fullest first. */
export const pageTitle = (...versions: string[]) => versions.find(t => t.length <= 60) ?? versions[versions.length - 1];
